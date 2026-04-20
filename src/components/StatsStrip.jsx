export default function StatsStrip({ counts }) {
  const processed = counts.total === 0 ? 0 : Math.round((counts.tagged / counts.total) * 100)

  return (
    <section className="stats" aria-label="Moderation statistics">
      <div className="stat">
        <div className="stat__label">Total Reports</div>
        <div className="stat__value">{counts.total}</div>
        <div className="stat__meta">Logged this week</div>
      </div>
      <div className="stat">
        <div className="stat__label">Awaiting Review</div>
        <div className="stat__value stat__value--accent">{counts.untagged}</div>
        <div className="stat__meta">Needs tagging</div>
      </div>
      <div className="stat">
        <div className="stat__label">Processed</div>
        <div className="stat__value stat__value--ok">{counts.tagged}</div>
        <div className="stat__meta">{processed}% of total</div>
      </div>
      <div className="stat">
        <div className="stat__label">Marked Invalid</div>
        <div className="stat__value stat__value--warn">{counts.invalid}</div>
        <div className="stat__meta">Dismissed reports</div>
      </div>
    </section>
  )
}
