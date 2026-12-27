import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({
  title,
  value,
  delta,
  deltaType = 'positive',
  subtitle,
  icon: Icon,
}) {
  return (
    <div className="bg-white border border-[#E2E8E5] rounded-xl p-5 flex flex-col justify-between hover:border-[#C5D3CC] transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums font-heading">
            {value}
          </p>
        </div>
        <div className="w-10 h-10 rounded-lg bg-[#E6F4EF] text-[#0F4C3A] flex items-center justify-center shrink-0">
          {Icon && <Icon className="w-5 h-5" />}
        </div>
      </div>
      {(delta || subtitle) && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          {delta && (
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                deltaType === 'positive'
                  ? 'text-emerald-700'
                  : deltaType === 'negative'
                  ? 'text-red-600'
                  : 'text-slate-600'
              }`}
            >
              {deltaType === 'positive' ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : deltaType === 'negative' ? (
                <TrendingDown className="w-3.5 h-3.5" />
              ) : null}
              {delta}
            </span>
          )}
          {subtitle && <span className="text-slate-400">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
