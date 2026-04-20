import { useState, useEffect, useMemo, useRef } from 'react'

export default function TaggingModal({
  messages,
  toxicityTypes,
  impactLevels,
  impactMeta,
  onSubmit,
  onClose
}) {
  const isBulk = messages.length > 1
  const first = messages[0]
  const existingTagged = !isBulk && first?.status === 'tagged'

  const [selectedTypes, setSelectedTypes] = useState(
    existingTagged ? [...first.toxicityTypes] : []
  )
  const [customOn, setCustomOn] = useState(!!first?.customToxicityType && !isBulk)
  const [customLabel, setCustomLabel] = useState(
    existingTagged && first.customToxicityType ? first.customToxicityType : ''
  )
  const [impact, setImpact] = useState(existingTagged ? first.impact : null)
  const [comment, setComment] = useState(existingTagged ? first.comment : '')
  const [touched, setTouched] = useState(false)

  const customInputRef = useRef(null)
  const dialogRef = useRef(null)


  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  // Focus custom input when enabled
  useEffect(() => {
    if (customOn && customInputRef.current) {
      customInputRef.current.focus()
    }
  }, [customOn])

  function toggleType(t) {
    setSelectedTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    )
  }

  const typeError =
    touched && selectedTypes.length === 0 && !(customOn && customLabel.trim())
      ? 'Select at least one toxicity type'
      : null

  const customError =
    touched && customOn && !customLabel.trim()
      ? 'Custom label is required'
      : null

  const impactError = touched && !impact ? 'Select an impact level' : null

  function handleSubmit() {
    setTouched(true)
    if ((selectedTypes.length === 0 && !(customOn && customLabel.trim())) || !impact) {
      return
    }
    if (customOn && !customLabel.trim()) return

    onSubmit({
      toxicityTypes: selectedTypes,
      customToxicityType: customOn && customLabel.trim() ? customLabel.trim() : null,
      impact,
      comment: comment.trim()
    })
  }

  const previewMessage = useMemo(() => {
    if (isBulk) {
      return `${messages.length} messages selected for batch tagging.`
    }
    return first?.message || ''
  }, [isBulk, messages.length, first])

  const previewReporter = useMemo(() => {
    if (isBulk) {
      const uniques = [...new Set(messages.map((m) => m.loggedBy))]
      if (uniques.length === 1) return uniques[0]
      return `${uniques.length} unique reporters`
    }
    return first?.loggedBy || ''
  }, [isBulk, messages, first])

  return (
    <div className="modal-scrim" onClick={onClose}>
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal__head">
          <div>
            <div className="modal__eyebrow">
              {isBulk ? 'Batch Tag' : existingTagged ? 'Edit Tag' : 'Tag Message'}
            </div>
            <h2 id="modal-title" className="modal__title">
              {isBulk ? 'Review and tag selected reports' : 'Assign toxicity & impact'}
            </h2>
          </div>
          <button className="modal__close" onClick={onClose} aria-label="Close">×</button>
        </header>

        <div className="modal__body">
          <div className="field">
            <label className="field__label">Message</label>
            <div className="field__readout">{previewMessage}</div>
          </div>

          <div className="field">
            <label className="field__label">Logged By</label>
            <div className="field__readout field__readout--mono">{previewReporter}</div>
          </div>

          <div className="field">
            <label className="field__label">
              Toxicity Type <span className="req">*</span>
              <span style={{
                marginLeft: 'auto',
                color: 'var(--paper-faint)',
                fontSize: 9,
                letterSpacing: '0.1em'
              }}>
                Multi-select
              </span>
            </label>
            <div className="chip-grid" > 
              {toxicityTypes.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip-toggle ${selectedTypes.includes(t) ? 'chip-toggle--on' : ''}`}
                  onClick={() => toggleType(t)}
                >
                  {t}
                </button>
              ))}
              <button
                type="button"
                className={`chip-toggle ${customOn ? 'chip-toggle--custom-on' : ''}`}
                onClick={() => setCustomOn((v) => !v)}
              >
                + Custom
              </button>
            </div>
            {customOn && (
              <input
                ref={customInputRef}
                className="custom-input"
                placeholder="Specify custom toxicity type…"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                maxLength={40}
              />
            )}
            {typeError && <div className="field-error">⚠ {typeError}</div>}
            {customError && <div className="field-error">⚠ {customError}</div>}
          </div>

          <div className="field">
            <label className="field__label">
              Impact <span className="req">*</span>
              <span style={{
                marginLeft: 'auto',
                color: 'var(--paper-faint)',
                fontSize: 9,
                letterSpacing: '0.1em'
              }}>
                Single-select
              </span>
            </label>
            <div className="impact-grid">
              {impactLevels.map((lvl, idx) => (
                <button
                  key={lvl}
                  type="button"
                  className={`impact-opt ${impact === lvl ? 'impact-opt--on' : ''}`}
                  style={{ '--swatch': impactMeta[lvl].swatch }}
                  onClick={() => setImpact(lvl)}
                >
                  <div className="impact-opt__num">0{idx + 1}</div>
                  <div className="impact-opt__label">{lvl}</div>
                </button>
              ))}
            </div>
            {impactError && <div className="field-error">⚠ {impactError}</div>}
          </div>

          <div className="field">
            <label className="field__label">Comment <span style={{ color: 'var(--paper-faint)' }}>(optional)</span></label>
            <textarea
              className="textarea"
              placeholder="Add context for the review team…"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={500}
            />
          </div>
        </div>

        <footer className="modal__foot">
          <div className="modal__foot-note">
            {isBulk
              ? `Applying tag to ${messages.length} messages`
              : existingTagged ? 'Editing existing tag' : 'New tag submission'}
          </div>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit}>
            {isBulk ? `Submit Batch Tag` : 'Submit Tag'}
          </button>
        </footer>
      </div>
    </div>
  )
}
