import { ArrowUpRight, ArrowDownRight, Activity, Hash } from 'lucide-react';
export default function Stats({ report }) {
  return (
    <div className="stats-grid">
      {[
        ['Highest reading', report.highest, ArrowUpRight, 'peach'],
        ['Lowest reading', report.lowest, ArrowDownRight, 'blue'],
        [
          'Average reading',
          report.average == null ? null : Number(report.average).toFixed(1),
          Activity,
          'teal',
        ],
        ['Total readings', report.count, Hash, 'purple'],
      ].map(([label, value, Icon, color]) => (
        <article className="stat-card" key={label}>
          <div className="flex justify-between items-center">
            <span>{label}</span>
            <span className={`stat-icon ${color}`}>
              <Icon size={18} />
            </span>
          </div>
          <div className="stat-value">
            <span className="value-enter" key={`${label}-${value}`}>
              {value ?? '—'}
            </span>
            <small>{label === 'Total readings' ? 'readings' : 'mg/dL'}</small>
          </div>
        </article>
      ))}
    </div>
  );
}
