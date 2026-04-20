export default function Checkbox({ checked, indeterminate, onChange, ariaLabel }) {
  const cls = [
    'checkbox',
    checked && !indeterminate ? 'checkbox--on' : '',
    indeterminate ? 'checkbox--indeterminate' : ''
  ].filter(Boolean).join(' ')

  return (
    <span
      role="checkbox"
      tabIndex={0}
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={ariaLabel}
      className={cls}
      onClick={(e) => { e.stopPropagation(); onChange && onChange() }}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          onChange && onChange()
        }
      }}
    />
  )
}
