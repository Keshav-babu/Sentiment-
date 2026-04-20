const LABELS = {
  untagged: 'Untagged',
  tagged:   'Processed',
  invalid:  'Invalid'
}

export default function StatusPill({ status }) {
  return (
    <span className={`status status--${status}`}>
      {LABELS[status] || status}
    </span>
  )
}
