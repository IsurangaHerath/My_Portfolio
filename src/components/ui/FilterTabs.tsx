interface FilterTabsProps {
  options: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
}

export function FilterTabs({ options, value, onChange, ariaLabel }: FilterTabsProps) {
  return (
    <div className="filter-tabs" role="group" aria-label={ariaLabel}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className="filter-tab"
          aria-pressed={opt.value === value}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
          {opt.count !== undefined && <span className="filter-tab-count">{opt.count}</span>}
        </button>
      ))}
    </div>
  );
}
