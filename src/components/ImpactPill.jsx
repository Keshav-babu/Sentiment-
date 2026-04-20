export default function ImpactPill({ impact }) {
  if (!impact) return null
  const cls = `impact impact--${impact.toLowerCase()}`
  return (
    <span className={cls}>
      <span className="impact__dot" />
      {impact}
    </span>
  )
}
