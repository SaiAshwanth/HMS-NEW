import React from 'react';
import { motion } from 'framer-motion';
import { AnimatedCounter } from './AnimatedCounter';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  badgeText,
  badgeType = 'teal', // 'teal', 'amber', 'rose', 'indigo'
  onClick,
  className = '',
}) => {
  const badgeStyles = {
    teal: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    amber: 'bg-amber-50 text-amber-800 border-amber-200/80',
    rose: 'bg-rose-50 text-rose-800 border-rose-200/80',
    indigo: 'bg-indigo-50 text-indigo-800 border-indigo-200/80',
  };

  const iconStyles = {
    teal: 'bg-teal-50/80 text-teal-700 border-teal-100 shadow-2xs',
    amber: 'bg-amber-50/80 text-amber-700 border-amber-100 shadow-2xs',
    rose: 'bg-rose-50/80 text-rose-700 border-rose-100 shadow-2xs',
    indigo: 'bg-indigo-50/80 text-indigo-700 border-indigo-100 shadow-2xs',
  };

  return (
    <motion.div
      whileHover={{ y: -3, transition: { duration: 0.2, ease: 'easeOut' } }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={onClick}
      className={`bg-white rounded-2xl p-5 border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_6px_16px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-teal-400/50 transition-all ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
              iconStyles[badgeType] || iconStyles.teal
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2 mb-2">
        <span className="text-3xl font-black text-slate-900 tracking-tight font-mono">
          <AnimatedCounter value={value} />
        </span>
        {badgeText && (
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
              badgeStyles[badgeType] || badgeStyles.teal
            }`}
          >
            {badgeText}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="text-xs text-slate-500 flex items-center gap-1.5">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};
