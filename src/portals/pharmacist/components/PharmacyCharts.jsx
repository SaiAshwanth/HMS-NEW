import React from 'react';

// Lightweight, dependency-free chart primitives — no charting library is
// installed in this project, and these visuals are simple enough that
// hand-rolled SVG is less code than wiring one in.

export const BarPairChart = ({ data, keys = ['received', 'dispensed'], labels = ['Received', 'Dispensed'], colors = ['#0D9488', '#0284C7'] }) => {
  const max = Math.max(1, ...data.flatMap((d) => keys.map((k) => d[k])));
  return (
    <div>
      <div className="flex items-end gap-3 h-40">
        {data.map((d) => (
          <div key={d.day} className="flex-1 flex items-end justify-center gap-1 h-full">
            {keys.map((k, i) => (
              <div
                key={k}
                className="flex-1 max-w-[14px] rounded-t-md transition-all duration-200 hover:opacity-80 hover:-translate-y-0.5"
                style={{ height: `${(d[k] / max) * 100}%`, backgroundColor: colors[i] }}
                title={`${labels[i]}: ${d[k]}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex gap-3 mt-2">
        {data.map((d) => (
          <div key={d.day} className="flex-1 text-center text-[11px] text-slate-500 font-medium">{d.day}</div>
        ))}
      </div>
      <div className="flex items-center gap-4 mt-3">
        {labels.map((l, i) => (
          <div key={l} className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colors[i] }} />
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

export const TrendBarChart = ({ data, valueKey = 'amount', labelKey = 'month', color = '#0D9488', formatValue = (v) => v }) => {
  const max = Math.max(1, ...data.map((d) => d[valueKey]));
  return (
    <div className="flex items-end gap-3 h-36">
      {data.map((d) => (
        <div key={d[labelKey]} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-default">
          <span className="text-[10px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">{formatValue(d[valueKey])}</span>
          <div className="w-full max-w-[36px] rounded-t-md transition-all duration-200 group-hover:opacity-80 group-hover:-translate-y-0.5" style={{ height: `${(d[valueKey] / max) * 100}%`, backgroundColor: color }} />
          <span className="text-[11px] text-slate-500 font-medium">{d[labelKey]}</span>
        </div>
      ))}
    </div>
  );
};

const DONUT_COLORS = { 'In Stock': '#059669', 'Low Stock': '#D97706', 'Out of Stock': '#E11D48', 'Expiring Soon': '#F59E0B', Expired: '#9F1239' };

export const InventoryDonut = ({ counts }) => {
  const entries = Object.entries(counts).filter(([, v]) => v > 0);
  const total = entries.reduce((sum, [, v]) => sum + v, 0) || 1;
  const r = 15.9155;
  let offset = 0;

  return (
    <div className="flex items-center gap-6 flex-wrap">
      <svg viewBox="0 0 36 36" className="w-32 h-32 -rotate-90 shrink-0">
        <circle cx="18" cy="18" r={r} fill="none" stroke="#F1F5F9" strokeWidth="4" />
        {entries.map(([status, value]) => {
          const pct = (value / total) * 100;
          const dashArray = `${pct} ${100 - pct}`;
          const circle = (
            <circle key={status} cx="18" cy="18" r={r} fill="none" stroke={DONUT_COLORS[status]} strokeWidth="4" strokeDasharray={dashArray} strokeDashoffset={-offset} strokeLinecap="butt" />
          );
          offset += pct;
          return circle;
        })}
      </svg>
      <div className="space-y-1.5">
        {entries.map(([status, value]) => (
          <div key={status} className="flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: DONUT_COLORS[status] }} />
            <span className="text-slate-600">{status}</span>
            <span className="font-semibold text-slate-900">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const HorizontalBarList = ({ items, valueKey = 'qty', labelKey = 'name', color = '#0D9488', suffix = ' units' }) => {
  const max = Math.max(1, ...items.map((i) => i[valueKey]));
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item[labelKey]} className="group">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-700 font-medium truncate pr-2 transition-colors group-hover:text-slate-900">{item[labelKey]}</span>
            <span className="text-slate-500 shrink-0">{item[valueKey]}{item[valueKey] === 1 && suffix === ' units' ? ' unit' : suffix}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-300 group-hover:opacity-80" style={{ width: `${(item[valueKey] / max) * 100}%`, backgroundColor: color }} />
          </div>
        </div>
      ))}
    </div>
  );
};
