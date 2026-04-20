import { useState, useMemo, useCallback } from 'react'
import { seedMessages, TOXICITY_TYPES, IMPACT_LEVELS, IMPACT_META } from './data/messages.js'
import Masthead from './components/Masthead.jsx'
import StatsStrip from './components/StatsStrip.jsx'
import QueueView from './components/QueueView.jsx'
import ProcessedView from './components/ProcessedView.jsx'
import TaggingModal from './components/TaggingModal.jsx'

const CURRENT_MODERATOR = 'mod_kael'

export default function App() {
  const [messages, setMessages] = useState(seedMessages)
  const [view, setView] = useState('queue') // 'queue' | 'processed'
  const [modalState, setModalState] = useState({ open: false, ids: [] })

  // counts for header/tab badges
  const counts = useMemo(() => {
    let untagged = 0, tagged = 0, invalid = 0
    for (const m of messages) {
      if (m.status === 'untagged') untagged++
      else if (m.status === 'tagged') tagged++
      else if (m.status === 'invalid') invalid++
    }
    return { untagged, tagged, invalid, total: messages.length }
  }, [messages])

  const openTagging = useCallback((ids) => {
    setModalState({ open: true, ids: Array.isArray(ids) ? ids : [ids] })
  }, [])

  const closeTagging = useCallback(() => {
    setModalState({ open: false, ids: [] })
  }, [])

  const submitTag = useCallback((payload) => {
    const { toxicityTypes, customToxicityType, impact, comment } = payload
    const stamp = new Date().toISOString()
    setMessages((prev) =>
      prev.map((m) => {
        if (!modalState.ids.includes(m.id)) return m
        return {
          ...m,
          status: 'tagged',
          toxicityTypes,
          customToxicityType: customToxicityType || null,
          impact,
          comment: comment || '',
          updatedBy: CURRENT_MODERATOR,
          updatedAt: stamp
        }
      })
    )
    closeTagging()
  }, [modalState.ids, closeTagging])

  const markInvalid = useCallback((id) => {
    const stamp = new Date().toISOString()
    setMessages((prev) =>
      prev.map((m) => m.id === id
        ? { ...m, status: 'invalid', updatedBy: CURRENT_MODERATOR, updatedAt: stamp }
        : m
      )
    )
  }, [])

  const bulkMarkInvalid = useCallback((ids) => {
    const stamp = new Date().toISOString()
    setMessages((prev) =>
      prev.map((m) => ids.includes(m.id)
        ? { ...m, status: 'invalid', updatedBy: CURRENT_MODERATOR, updatedAt: stamp }
        : m
      )
    )
  }, [])

  const restoreMessage = useCallback((id) => {
    setMessages((prev) =>
      prev.map((m) => m.id === id
        ? { ...m, status: m.toxicityTypes.length ? 'tagged' : 'untagged' }
        : m
      )
    )
  }, [])

  const modalMessages = useMemo(
    () => messages.filter((m) => modalState.ids.includes(m.id)),
    [messages, modalState.ids]
  )

  return (
    <div className="app">
      <Masthead
        view={view}
        onViewChange={setView}
        counts={counts}
      />

      <main className="main">
        <StatsStrip counts={counts} />

        {view === 'queue' ? (
          <QueueView
            messages={messages}
            onTag={openTagging}
            onInvalidate={markInvalid}
            onBulkInvalidate={bulkMarkInvalid}
            onRestore={restoreMessage}
          />
        ) : (
          <ProcessedView
            messages={messages}
            onEdit={openTagging}
          />
        )}
      </main>

      {modalState.open && (
        <TaggingModal
          messages={modalMessages}
          toxicityTypes={TOXICITY_TYPES}
          impactLevels={IMPACT_LEVELS}
          impactMeta={IMPACT_META}
          onSubmit={submitTag}
          onClose={closeTagging}
        />
       )}
    </div>
  )
}
