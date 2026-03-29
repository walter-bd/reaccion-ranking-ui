type YearTabsProps = {
  options: Array<{ key: string; label: string }>
  value: string
  onChange: (value: string) => void
}

export function YearTabs({ options, value, onChange }: YearTabsProps) {
  return (
    <div className="year-tabs" aria-label="Selector de período">
      {options.map((option) => (
        <button
          key={option.key}
          className={`year-tabs__button ${value === option.key ? 'year-tabs__button--active' : ''}`}
          onClick={() => onChange(option.key)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
