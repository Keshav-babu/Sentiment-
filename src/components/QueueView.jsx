import { useState, useMemo } from 'react'
import { TOXICITY_TYPES, IMPACT_LEVELS, IMPACT_META } from '../data/messages.js'
import ImpactPill from './ImpactPill.jsx'
import StatusPill from './StatusPill.jsx'
import Checkbox from './Checkbox.jsx'

const PAGE_SIZE = 25

export default function QueueView({ messages, onTag, onInvalidate, onBulkInvalidate, onRestore }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // all | untagged | tagged | invalid
  const [typeFilter, setTypeFilter] = useState('all')
  const [impactFilter, setImpactFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(() => new Set())

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return messages.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false
      if (typeFilter !== 'all') {
        if (!m.toxicityTypes.includes(typeFilter)) return false
      }
      if (impactFilter !== 'all' && m.impact !== impactFilter) return false
      if (q) {
        const hay = (m.message + ' ' + m.loggedBy).toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [messages, search, statusFilter, typeFilter, impactFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageSlice = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, safePage])

  if (page !== safePage) {
    setPage(safePage)
  }

  const pageIds = pageSlice.map((m) => m.id)
  const pageTaggables = pageSlice.filter((m) => m.status !== 'invalid').map((m) => m.id)
  const selectedOnPage = pageTaggables.filter((id) => selected.has(id))
  const allSelectedOnPage = pageTaggables.length > 0 && selectedOnPage.length === pageTaggables.length
  const someSelectedOnPage = selectedOnPage.length > 0 && !allSelectedOnPage

  function togglePageSelection() {
    const next = new Set(selected)
    if (allSelectedOnPage) {
      pageTaggables.forEach((id) => next.delete(id))
    } else {
      pageTaggables.forEach((id) => next.add(id))
    }
    setSelected(next)
  }

  function toggleRow(id) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  function clearSelection() {
    setSelected(new Set())
  }

  function tagSelected() {
    onTag([...selected])
    clearSelection()
  }

  function invalidateSelected() {
    onBulkInvalidate([...selected])
    clearSelection()
  }

  function resetFilters() {
    setSearch('')
    setStatusFilter('all')
    setTypeFilter('all')
    setImpactFilter('all')
    setPage(1)
  }

  const anyFiltered = filtered.length > 0

  return (
    <>
      <div className="toolbar" style={{border:"1px solid red"}}  aria-label="Message filters">
        <input
          className="search"
          placeholder="Search message or reporter…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
        />

        <div className="toolbar__group">
          <span className="toolbar__label">Status</span>
          <button
            className={`chip-btn ${statusFilter === 'all' ? 'chip-btn--active' : ''}`}
            onClick={() => { setStatusFilter('all'); setPage(1) }}
          >All</button>
          <button
            className={`chip-btn ${statusFilter === 'untagged' ? 'chip-btn--active' : ''}`}
            onClick={() => { setStatusFilter('untagged'); setPage(1) }}
          >Untagged</button>
          <button
            className={`chip-btn ${statusFilter === 'tagged' ? 'chip-btn--active' : ''}`}
            onClick={() => { setStatusFilter('tagged'); setPage(1) }}
          >Tagged</button>
          <button
            className={`chip-btn ${statusFilter === 'invalid' ? 'chip-btn--active' : ''}`}
            onClick={() => { setStatusFilter('invalid'); setPage(1) }}
          >Invalid</button>
        </div>

        <div className="toolbar__group">
          <span className="toolbar__label">Type</span>
          <select
            className="select"
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1) }}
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
            onChange={(e) => { setImpactFilter(e.target.value); setPage(1) }}
          >
            <option value="all">Any</option>
            {IMPACT_LEVELS.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>

        <div className="toolbar__spacer" />

        {(search || statusFilter !== 'all' || typeFilter !== 'all' || impactFilter !== 'all') && (
          <button className="chip-btn chip-btn--danger" onClick={resetFilters}>
            Clear filters
          </button>
        )}
      </div>

      {/* Bulk action */}
      {selected.size > 0 && (
        <div className="bulk-bar" role="region" aria-label="Bulk actions">
          <div className="bulk-bar__count">
            <em>{selected.size}</em> selected
          </div>
          <div className="bulk-bar__label">Batch action</div>
          <div className="bulk-bar__spacer" />
          <button className="btn-ghost" onClick={clearSelection}>Clear</button>
          <button className="btn-ghost" onClick={invalidateSelected}>Mark Invalid</button>
          <button className="btn-primary" onClick={tagSelected}>
            Tag {selected.size} Message{selected.size > 1 ? 's' : ''}
          </button>
        </div>
      )}

      {/* Show in  Table */}
      <div className="table-wrap">
        {anyFiltered ? (
          <>
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th className="td-check">
                      <Checkbox
                        checked={allSelectedOnPage}
                        indeterminate={someSelectedOnPage}
                        onChange={togglePageSelection}
                        ariaLabel="Select all on page"
                      />
                    </th>
                    <th className="td-num">#</th>
                    <th className="td-by">Logged By</th>
                    <th className="td-msg">Message</th>
                    <th>Toxicity Type</th>
                    <th>Impact</th>
                    <th className="td-status">Status</th>
                    <th className="td-action">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pageSlice.map((m) => (
                    <MessageRow
                      key={m.id}
                      message={m}
                      selected={selected.has(m.id)}
                      onToggle={() => toggleRow(m.id)}
                      onTag={() => onTag(m.id)}
                      onInvalidate={() => onInvalidate(m.id)}
                      onRestore={() => onRestore(m.id)}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={safePage}
              totalPages={totalPages}
              totalCount={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </>
        ) : (
          <NoDataFound
            title="No messages match"
            text="Try adjusting filters or clearing search"
          />
        )}
      </div>
    </>
  )
}

function MessageRow({ message, selected, onToggle, onTag, onInvalidate, onRestore }) {
  const { id, loggedBy, message: text, status, toxicityTypes, customToxicityType, impact } = message
  const displayTypes = [...toxicityTypes]
  if (customToxicityType) displayTypes.push(`★ ${customToxicityType}`)

  const rowClass = [
    status === 'untagged' ? 'row--untagged' : '',
    status === 'invalid' ? 'row--invalid' : '',
    selected ? 'row--selected' : ''
  ].filter(Boolean).join(' ')

  return (
    <tr className={rowClass}>
      <td className="td-check">
        {status !== 'invalid' && (
          <Checkbox
            checked={selected}
            onChange={onToggle}
            ariaLabel={`Select message ${id}`}
          />
        )}
      </td>
      <td className="td-num">{String(id).padStart(3, '0')}</td>
      <td className="td-by">{loggedBy}</td>
      <td className="td-msg msg-cell" onClick={onTag} title="Click to tag">
        <div className="msg-text">{text}</div>
      </td>
      <td>
        {displayTypes.length > 0 ? (
          <>
            {displayTypes.slice(0, 2).map((t) => (
              <span key={t} className="tag-chip">{t}</span>
            ))}
            {displayTypes.length > 2 && (
              <span className="tag-chip tag-chip--more">+{displayTypes.length - 2}</span>
            )}
          </>
        ) : (
          <span className="placeholder">— not tagged —</span>
        )}
      </td>
      <td>
        {impact ? (
          <ImpactPill impact={impact} />
        ) : (
          <span className="placeholder">—</span>
        )}
      </td>
      <td className="td-status">
        <StatusPill status={status} />
      </td>
      <td className="td-action">
        {status === 'invalid' ? (
          <button className="action-btn action-btn--invalidate" onClick={onRestore}>
            Restore
          </button>
        ) : (
          <button className="action-btn" onClick={onTag}>
            {status === 'tagged' ? 'Edit' : 'Tag'}
          </button>
        )}
      </td>
    </tr>
  )
}

function Pagination({ page, totalPages, totalCount, pageSize, onPageChange }) {
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, totalCount)

  // Build a condensed page list: 1, ..., current-1, current, current+1, ..., last
  function pageNumbers() {
    const pages = new Set([1, totalPages, page - 1, page, page + 1])
    return [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b)
  }

  const nums = pageNumbers()

  return (
    <div className="pagination">
      <div className="pagination__info">
        {totalCount === 0
          ? 'No records'
          : `${start}–${end} of ${totalCount}`}
      </div>
      <div className="pagination__controls">
        <button
          className="page-btn"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          aria-label="Previous page"
        >‹</button>
        {nums.map((n, i) => {
          const prev = nums[i - 1]
          const gap = prev && n - prev > 1
          return (
            <span key={n} style={{ display: 'inline-flex', gap: 6 }}>
              {gap && <span className="pagination__info" style={{ padding: '0 2px' }}>…</span>}
              <button
                className={`page-btn ${n === page ? 'page-btn--active' : ''}`}
                onClick={() => onPageChange(n)}
              >
                {n}
              </button>
            </span>
          )
        })}
        <button
          className="page-btn"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          aria-label="Next page"
        >›</button>
      </div>
    </div>
  )
}

function NoDataFound({ title, text }) {
  return (
    <div className="empty">
      <div className="empty__mark">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" strokeLinecap="round" />
        </svg>
      </div>
      <div className="empty__title">{title}</div>
      <div className="empty__text">{text}</div>
    </div>
  )
}
