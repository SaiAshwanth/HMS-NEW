import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AnimatedCounter } from './AnimatedCounter';
import { ArrowUpRight, Activity, Radio, Sparkles } from 'lucide-react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  badgeText,
  badgeType = 'teal', // 'teal', 'indigo', 'rose', 'amber'
  onClick,
  isHighlighted = false,
  onMouseEnter,
  onMouseLeave,
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Futuristic theme configurations: glowing accents, telemetry wave colors, and HUD gradients
  const themeConfig = {
    teal: {
      accentColor: 'text-teal-700',
      badgeBg: 'bg-emerald-500/10 text-emerald-800 border-emerald-500/30',
      iconBox: 'bg-emerald-50 text-teal-800 border-teal-200/80 shadow-[0_0_15px_rgba(20,184,166,0.15)]',
      highlightBorder: 'border-emerald-500/80 ring-2 ring-emerald-500/25',
      glowShadow: 'shadow-[0_12px_36px_-6px_rgba(16,185,129,0.25),0_0_0_1px_rgba(16,185,129,0.2)]',
      gradientBg: 'from-emerald-50/50 via-white to-white',
      topScanline: 'from-emerald-400 via-teal-300 to-emerald-500',
      dotColor: 'bg-emerald-500',
      pingColor: 'bg-emerald-400',
      waveStroke: '#10b981',
      ambientGlow: 'rgba(16, 185, 129, 0.12)',
      tagLabel: 'OPD // ACTIVE',
    },
    indigo: {
      accentColor: 'text-indigo-700',
      badgeBg: 'bg-indigo-500/10 text-indigo-800 border-indigo-500/30',
      iconBox: 'bg-indigo-50 text-indigo-800 border-indigo-200/80 shadow-[0_0_15px_rgba(99,102,241,0.15)]',
      highlightBorder: 'border-indigo-500/80 ring-2 ring-indigo-500/25',
      glowShadow: 'shadow-[0_12px_36px_-6px_rgba(99,102,241,0.25),0_0_0_1px_rgba(99,102,241,0.2)]',
      gradientBg: 'from-indigo-50/50 via-white to-white',
      topScanline: 'from-indigo-400 via-sky-300 to-indigo-500',
      dotColor: 'bg-indigo-500',
      pingColor: 'bg-indigo-400',
      waveStroke: '#6366f1',
      ambientGlow: 'rgba(99, 102, 241, 0.12)',
      tagLabel: 'IPD // BEDS',
    },
    rose: {
      accentColor: 'text-rose-700',
      badgeBg: 'bg-rose-500/10 text-rose-800 border-rose-500/30',
      iconBox: 'bg-rose-50 text-rose-800 border-rose-200/80 shadow-[0_0_15px_rgba(244,63,94,0.18)]',
      highlightBorder: 'border-rose-500/80 ring-2 ring-rose-500/25',
      glowShadow: 'shadow-[0_12px_36px_-6px_rgba(244,63,94,0.25),0_0_0_1px_rgba(244,63,94,0.2)]',
      gradientBg: 'from-rose-50/50 via-white to-white',
      topScanline: 'from-rose-500 via-red-400 to-orange-400',
      dotColor: 'bg-rose-500',
      pingColor: 'bg-rose-400',
      waveStroke: '#f43f5e',
      ambientGlow: 'rgba(244, 63, 94, 0.14)',
      tagLabel: 'TRAUMA // ALERT',
    },
    amber: {
      accentColor: 'text-amber-700',
      badgeBg: 'bg-amber-500/10 text-amber-800 border-amber-500/30',
      iconBox: 'bg-amber-50 text-amber-800 border-amber-200/80 shadow-[0_0_15px_rgba(245,158,11,0.15)]',
      highlightBorder: 'border-amber-500/80 ring-2 ring-amber-500/25',
      glowShadow: 'shadow-[0_12px_36px_-6px_rgba(245,158,11,0.25),0_0_0_1px_rgba(245,158,11,0.2)]',
      gradientBg: 'from-amber-50/50 via-white to-white',
      topScanline: 'from-amber-400 via-yellow-300 to-amber-500',
      dotColor: 'bg-amber-500',
      pingColor: 'bg-amber-400',
      waveStroke: '#f59e0b',
      ambientGlow: 'rgba(245, 158, 11, 0.12)',
      tagLabel: 'METRICS // LIVE',
    },
  };

  const theme = themeConfig[badgeType] || themeConfig.teal;
  const activeHighlight = isHighlighted || isHovered;

  return (
    <motion.div
      animate={{
        y: activeHighlight ? -6 : 0,
        scale: activeHighlight ? 1.02 : 1,
      }}
      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={onClick}
      onMouseEnter={(e) => {
        setIsHovered(true);
        if (onMouseEnter) onMouseEnter(e);
      }}
      onMouseLeave={(e) => {
        setIsHovered(false);
        if (onMouseLeave) onMouseLeave(e);
      }}
      className={`group relative overflow-hidden rounded-3xl p-5 sm:p-6 transition-all duration-300 select-none ${
        activeHighlight
          ? `${theme.highlightBorder} ${theme.glowShadow} bg-gradient-to-b ${theme.gradientBg}`
          : 'bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-slate-300'
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* 1. Futuristic Ambient Mesh Background Glow */}
      <div
        className="pointer-events-none absolute -top-16 -right-16 w-36 h-36 rounded-full blur-2xl transition-opacity duration-500"
        style={{
          background: theme.ambientGlow,
          opacity: activeHighlight ? 0.9 : 0.35,
        }}
      />

      {/* 2. Futuristic Top Holographic Scanner Light Bar */}
      {activeHighlight && (
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          exit={{ scaleX: 0, opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${theme.topScanline}`}
        />
      )}

      {/* 3. Subtle Cyber Micro-Grid Pattern in background */}
      <div 
        className="pointer-events-none absolute inset-0 opacity-[0.025] bg-[radial-gradient(#0f172a_1px,transparent_1px)] [background-size:12px_12px]" 
      />

      {/* 4. Futuristic Animated ECG / Telemetry Heartbeat Waveform */}
      <div className="pointer-events-none absolute bottom-0 right-0 left-0 h-12 overflow-hidden opacity-25 group-hover:opacity-60 transition-opacity duration-300">
        <svg
          viewBox="0 0 300 50"
          className="w-full h-full preserve-3d"
          fill="none"
          preserveAspectRatio="none"
        >
          <motion.path
            d="M0,25 L45,25 L55,10 L65,40 L75,18 L85,32 L95,25 L160,25 L170,8 L180,44 L190,16 L200,34 L210,25 L300,25"
            stroke={theme.waveStroke}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0.8, opacity: 0.5 }}
            animate={{
              strokeDashoffset: activeHighlight ? [0, -100] : [0, -50],
            }}
            transition={{
              repeat: Infinity,
              duration: activeHighlight ? 2 : 4,
              ease: 'linear',
            }}
            strokeDasharray="6 4"
          />
        </svg>
      </div>

      {/* 5. Header: Micro Status HUD + Title & Floating Cyber Icon */}
      <div className="relative z-10 flex items-start justify-between gap-3 mb-3">
        <div className="space-y-1">
          {/* Futuristic Micro-Telemetry Label */}
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full ${theme.pingColor} ${
                  activeHighlight ? 'opacity-100' : 'opacity-40'
                }`}
              />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${theme.dotColor}`} />
            </span>
            <span className="font-mono text-[9px] font-black tracking-widest text-slate-400 uppercase">
              {theme.tagLabel}
            </span>
          </div>

          {/* Main Title */}
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 group-hover:text-slate-900 transition-colors">
            {title}
          </h4>
        </div>

        {/* Cyber Icon Box */}
        {Icon && (
          <motion.div
            whileHover={{ rotate: 8, scale: 1.1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-all duration-300 shrink-0 ${theme.iconBox}`}
          >
            <Icon className="w-5 h-5" />
          </motion.div>
        )}
      </div>

      {/* 6. Metric Hero Value & Futuristic Status Badge */}
      <div className="relative z-10 flex items-baseline gap-2.5 mb-2.5">
        <span className="text-3xl sm:text-4xl font-black tracking-tight font-mono text-slate-900 drop-shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
          <AnimatedCounter value={value} />
        </span>

        {badgeText && (
          <motion.span
            animate={activeHighlight ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
            className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border shadow-2xs ${theme.badgeBg}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColor}`} />
            <span>{badgeText}</span>
          </motion.span>
        )}
      </div>

      {/* 7. Subtitle & Interactive Explore Prompt */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-xs pt-1">
        <p className="text-slate-500 font-medium text-[11px] sm:text-xs leading-snug line-clamp-1">
          {subtitle}
        </p>

        {onClick && (
          <motion.div
            animate={{
              x: activeHighlight ? 0 : -4,
              opacity: activeHighlight ? 1 : 0.35,
            }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-0.5 text-[10px] font-bold text-slate-700 shrink-0"
          >
            <span className="hidden sm:inline">Open</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </motion.div>
        )}
      </div>

      {/* 8. Corner High-Tech Accent Brackets (Faint Cyber Aesthetic) */}
      <div className="pointer-events-none absolute bottom-2 left-2 w-2 h-2 border-b-2 border-l-2 border-slate-300/40 rounded-bl-sm" />
      <div className="pointer-events-none absolute bottom-2 right-2 w-2 h-2 border-b-2 border-r-2 border-slate-300/40 rounded-br-sm" />
    </motion.div>
  );
};
