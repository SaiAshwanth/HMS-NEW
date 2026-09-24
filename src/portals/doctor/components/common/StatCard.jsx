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
  isHighlighted = false,
  onMouseEnter,
  onMouseLeave,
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

  const highlightTheming = {
    teal: {
      border: 'border-emerald-500 ring-2 ring-emerald-500/30',
      shadow: 'shadow-[0_16px_36px_-6px_rgba(16,185,129,0.22)]',
      bg: 'bg-gradient-to-b from-emerald-50/70 via-white to-white',
      topBar: 'bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500',
      dot: 'bg-emerald-500',
      ping: 'bg-emerald-400',
      iconGlow: 'bg-emerald-100 text-emerald-800 border-emerald-300 shadow-sm scale-105',
    },
    indigo: {
      border: 'border-indigo-500 ring-2 ring-indigo-500/30',
      shadow: 'shadow-[0_16px_36px_-6px_rgba(99,102,241,0.22)]',
      bg: 'bg-gradient-to-b from-indigo-50/70 via-white to-white',
      topBar: 'bg-gradient-to-r from-indigo-400 via-sky-400 to-indigo-500',
      dot: 'bg-indigo-500',
      ping: 'bg-indigo-400',
      iconGlow: 'bg-indigo-100 text-indigo-800 border-indigo-300 shadow-sm scale-105',
    },
    rose: {
      border: 'border-rose-500 ring-2 ring-rose-500/30',
      shadow: 'shadow-[0_16px_36px_-6px_rgba(244,63,94,0.22)]',
      bg: 'bg-gradient-to-b from-rose-50/70 via-white to-white',
      topBar: 'bg-gradient-to-r from-rose-400 via-red-400 to-rose-500',
      dot: 'bg-rose-500',
      ping: 'bg-rose-400',
      iconGlow: 'bg-rose-100 text-rose-800 border-rose-300 shadow-sm scale-105',
    },
    amber: {
      border: 'border-amber-500 ring-2 ring-amber-500/30',
      shadow: 'shadow-[0_16px_36px_-6px_rgba(245,158,11,0.22)]',
      bg: 'bg-gradient-to-b from-amber-50/70 via-white to-white',
      topBar: 'bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500',
      dot: 'bg-amber-500',
      ping: 'bg-amber-400',
      iconGlow: 'bg-amber-100 text-amber-800 border-amber-300 shadow-sm scale-105',
    },
  };

  const hl = highlightTheming[badgeType] || highlightTheming.teal;

  return (
    <motion.div
      animate={{
        y: isHighlighted ? -5 : 0,
        scale: isHighlighted ? 1.02 : 1,
      }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      whileHover={{ y: -5, scale: 1.02, transition: { duration: 0.2 } }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`relative overflow-hidden rounded-2xl p-5 border transition-all duration-300 ${
        isHighlighted
          ? `${hl.border} ${hl.shadow} ${hl.bg}`
          : 'bg-white border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_6px_16px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-slate-300'
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* Top Highlight Accent Bar */}
      {isHighlighted && (
        <motion.div
          layoutId="highlightBar"
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className={`absolute top-0 left-0 right-0 h-1.5 ${hl.topBar}`}
        />
      )}

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {isHighlighted && (
            <span className="flex h-2 w-2 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${hl.ping} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${hl.dot}`}></span>
            </span>
          )}
          <span
            className={`text-xs font-bold uppercase tracking-wider transition-colors duration-200 ${
              isHighlighted ? 'text-slate-900 font-extrabold' : 'text-slate-500'
            }`}
          >
            {title}
          </span>
        </div>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-300 ${
              isHighlighted ? hl.iconGlow : (iconStyles[badgeType] || iconStyles.teal)
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2 mb-2">
        <span
          className={`text-3xl font-black tracking-tight font-mono transition-colors duration-200 ${
            isHighlighted ? 'text-slate-950' : 'text-slate-900'
          }`}
        >
          <AnimatedCounter value={value} />
        </span>
        {badgeText && (
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border transition-all duration-200 ${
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
