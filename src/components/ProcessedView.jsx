import { useState, useMemo } from 'react'
import { TOXICITY_TYPES, IMPACT_LEVELS, IMPACT_META } from '../data/messages.js'
import ImpactPill from './ImpactPill.jsx'

export default function ProcessedView({ messages, onEdit }) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [impactFilter, setImpactFilter] = useState('all')
  const [sort, setSort] = useState('recent') // 'recent' | 'impact'

  const processed = useMemo(() => {
    const q = search.trim().toLowerCase()
    const filtered = messages
      .filter((m) => m.status === 'tagged')
      .filter((m) => {
        if (typeFilter !== 'all' && !m.toxicityTypes.includes(typeFilter)) return false
        if (impactFilter !== 'all' && m.impact !== impactFilter) return false
        if (q) {
          const hay = (m.message + ' ' + m.loggedBy + ' ' + (m.comment || '')).toLowerCase()
          if (!hay.includes(q)) return false
        }
        return true
      })

    if (sort === 'impact') {
      filtered.sort((a, b) => (IMPACT_META[b.impact]?.rank || 0) - (IMPACT_META[a.impact]?.rank || 0))
    } else {
      filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    }
    return filtered
  }, [messages, search, typeFilter, impactFilter, sort])

  return (
    <>
      <div className="toolbar">
        <input
          className="search"
          placeholder="Search processed reports…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="toolbar__group">
          <span className="toolbar__label">Type</span>
          <select
            className="select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">Any</option>
            {TOXICITY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="toolbar__group">
          <span className="toolbar__label">Impact</span>
          <select
            className="select"
            value={impactFilter}
            onChange={(e) => setImpactFilter(e.target.value)}
          >
            <option value="all">Any</option>
            {IMPACT_LEVELS.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>

        <div className="toolbar__group">
          <span className="toolbar__label">Sort</span>
          <button
            className={`chip-btn ${sort === 'recent' ? 'chip-btn--active' : ''}`}
            onClick={() => setSort('recent')}
          >Recent</button>
          <button
            className={`chip-btn ${sort === 'impact' ? 'chip-btn--active' : ''}`}
            onClick={() => setSort('impact')}
          >Impact</button>
        </div>
      </div>

      {processed.length === 0 ? (
        <div className="table-wrap">
          <div className="empty">
            <div className="empty__title">No processed reports yet</div>
            <div className="empty__text">Tag messages from the queue to see them here</div>
          </div>
        </div>
      ) : (
        <div className="processed-grid">
          {processed.map((m) => (
            <ReportCard key={m.id} message={m} onEdit={() => onEdit(m.id)} />
          ))}
        </div>
      )}
    </>
  )
}

function ReportCard({ message, onEdit }) {
  const { id, loggedBy, message: text, toxicityTypes, customToxicityType, impact, comment, updatedBy, updatedAt } = message
  const swatch = IMPACT_META[impact]?.swatch || 'var(--paper-faint)'
  const dt = new Date(updatedAt)
  const displayTypes = [...toxicityTypes]
  if (customToxicityType) displayTypes.push(`★ ${customToxicityType}`)

  return (
    <article className="report" style={{ '--impact': swatch }}>
      <div className="report__rail" />
      <div className="report__main">
        <div className="report__meta-row">
          <span className="report__id">#{String(id).padStart(3, '0')}</span>
          <span className="report__by">{loggedBy}</span>
          <ImpactPill impact={impact} />
        </div>
        <div className="report__quote">"{text}"</div>
        <div className="report__tags">
          {displayTypes.map((t) => (
            <span key={t} className="tag-chip">{t}</span>
          ))}
        </div>
        {comment && (
          <div className="report__comment">
            <span className="report__comment-label">Moderator note</span>
            {comment}
          </div>
        )}
      </div>
      <div className="report__side">
        <div className="report__time">
          {dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          <br />
          {dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </div>
        <div className="report__updater">{updatedBy}</div>
        <button className="action-btn" onClick={onEdit}>Edit</button>
      </div>
    </article>
  )
}
