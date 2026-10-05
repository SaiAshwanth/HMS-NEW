import React from 'react';
import { Search, ChevronDown, Inbox } from 'lucide-react';
import { cn } from '../../../utils/cn';
import { toneClasses, toneDot } from '../utils/statusStyles';

export const Card = ({ className, children, ...props }) => (
  <div className={cn('bg-white rounded-2xl border border-slate-200 shadow-sm', className)} {...props}>
    {children}
  </div>
);

export const StatusBadge = ({ status, className }) => (
  <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold uppercase tracking-wide whitespace-nowrap', toneClasses(status), className)}>
    <span className={cn('w-1.5 h-1.5 rounded-full', toneDot(status))} />
    {status}
  </span>
);

export const KpiCard = ({ icon: Icon, label, value, hint, tone = 'teal' }) => {
  const toneStyles = {
    teal: 'bg-teal-50 text-teal-700',
    amber: 'bg-amber-50 text-amber-700',
    rose: 'bg-rose-50 text-rose-700',
    sky: 'bg-sky-50 text-sky-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  };
  return (
    <Card className="group p-5 flex flex-col gap-3 pp-hover-card hover:border-slate-300">
      <div className="flex items-center justify-between">
        <span className={cn('inline-flex items-center justify-center w-10 h-10 rounded-xl transition-transform duration-200 group-hover:scale-105', toneStyles[tone])}>
          <Icon className="w-5 h-5" />
        </span>
      </div>
      <div>
        <div className="text-2xl font-extrabold text-slate-900 tracking-tight">{value}</div>
        <div className="text-xs text-slate-500 mt-0.5">{label}</div>
      </div>
      {hint && <div className="text-[11px] text-slate-400">{hint}</div>}
    </Card>
  );
};

export const PageHeader = ({ title, subtitle, actions }) => (
  <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
    <div>
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
      {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
  </div>
);

export const SearchInput = ({ value, onChange, placeholder = 'Search...', className }) => (
  <div className={cn('relative', className)}>
    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-400 transition-colors"
    />
  </div>
);

export const Select = ({ value, onChange, options, label, className }) => (
  <div className={cn('relative', className)}>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="appearance-none w-full pl-3 pr-8 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-400 cursor-pointer"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
  </div>
);

export const EmptyState = ({ icon: Icon = Inbox, title = 'Nothing here yet', subtitle, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-16 px-6">
    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
      <Icon className="w-5 h-5 text-slate-400" />
    </div>
    <div className="text-sm font-semibold text-slate-700">{title}</div>
    {subtitle && <div className="text-xs text-slate-500 mt-1 max-w-sm">{subtitle}</div>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const Skeleton = ({ className }) => <div className={cn('animate-pulse bg-slate-100 rounded-lg', className)} />;

// minWidth: pass 'min-w-0' when the table hides its own columns on small screens.
export const Table = ({ children, className, minWidth = 'min-w-[720px]' }) => (
  <div className={cn('overflow-x-auto rounded-xl border border-slate-200', className)}>
    <table className={cn('w-full text-sm', minWidth)}>{children}</table>
  </div>
);

export const THead = ({ children }) => (
  <thead>
    <tr className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 border-b border-slate-200">{children}</tr>
  </thead>
);

export const Th = ({ children, className }) => <th className={cn('text-left font-semibold px-4 py-3 whitespace-nowrap', className)}>{children}</th>;

export const Td = ({ children, className }) => <td className={cn('px-4 py-3.5 align-middle text-slate-700', className)}>{children}</td>;

export const Tr = ({ children, className, ...props }) => (
  <tr className={cn('border-b border-slate-100 last:border-0 hover:bg-slate-50/80 transition-colors', className)} {...props}>
    {children}
  </tr>
);

export const IconButton = ({ icon: Icon, label, className, ...props }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className={cn(
      'pp-press inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/40 disabled:opacity-40 disabled:pointer-events-none',
      className
    )}
    {...props}
  >
    <Icon className="w-4 h-4" />
  </button>
);

export const Button = ({ variant = 'primary', size = 'md', icon: Icon, loading, className, children, disabled, type = 'button', ...props }) => {
  const variants = {
    primary: 'bg-teal-800 text-white hover:bg-teal-700 shadow-sm shadow-teal-900/10 hover:shadow-md hover:shadow-teal-900/15',
    secondary: 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50',
    outline: 'bg-transparent text-teal-800 border border-teal-200 hover:bg-teal-50 hover:border-teal-300',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-900/10',
  };
  const sizes = { sm: 'text-xs px-3 py-1.5 gap-1.5', md: 'text-sm px-4 py-2.5 gap-2', icon: 'p-2.5 aspect-square' };
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'group pp-press inline-flex items-center justify-center font-semibold rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-teal-500/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none select-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading ? <span className="w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin" /> : Icon ? <Icon className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" /> : null}
      {children}
    </button>
  );
};

export const FilterChip = ({ label, onClear }) => (
  <span className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-medium transition-colors hover:bg-teal-100/80">
    {label}
    <button type="button" onClick={onClear} aria-label={`Clear ${label} filter`} className="w-4 h-4 rounded-full hover:bg-teal-200/70 transition-colors flex items-center justify-center">
      ×
    </button>
  </span>
);
