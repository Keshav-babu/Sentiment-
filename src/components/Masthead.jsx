export default function Masthead({ view, onViewChange, counts }) {
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
  }).toUpperCase()

  return (
    <header className="masthead" style={{border:"1px solid red"}}>
      <div className="masthead__row">
        <div>
          <div className="masthead__brand">
            <div>
              <h1 className="masthead__title">
                Sentiment <em>Score</em>
              </h1>
              <div className="masthead__sub">Toxic Messages Dashboard</div>
            </div>
          </div>
        </div>
        <div className="masthead__meta">
          <div>Moderator · mod_random</div>
          <div>{dateStr}</div>
        </div>
      </div>

      <nav className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={view === 'queue'}
          className={`tab ${view === 'queue' ? 'tab--active' : ''}`}
          onClick={() => onViewChange('queue')}
        >
          Message Queue
          <span className="tab__count">{counts.untagged}</span>
        </button>
        <button
          role="tab"
          aria-selected={view === 'processed'}
          className={`tab ${view === 'processed' ? 'tab--active' : ''}`}
          onClick={() => onViewChange('processed')}
        >
          Processed Reports
          <span className="tab__count">{counts.tagged}</span>
        </button>
      </nav>
    </header>
  )
}
