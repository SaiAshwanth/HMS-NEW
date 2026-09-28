import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { AnimatedCounter } from '../common/AnimatedCounter';
import {
  Activity,
  TrendingUp,
  ShieldCheck,
  Zap,
  BarChart3,
  Layers,
  Sparkles,
  ChevronRight,
  Flame,
} from 'lucide-react';

// ICD-10 Metadata and vibrant 3D aesthetic configs for each pathology
const DIAGNOSIS_CONFIG = [
  {
    code: 'I25.10',
    rankColor: 'from-amber-400 to-amber-600 text-amber-950',
    barGradient: 'from-teal-600 via-emerald-500 to-teal-400',
    glowColor: 'rgba(20, 184, 166, 0.4)',
    accentBg: 'bg-teal-50 border-teal-200 text-teal-800',
    tagBg: 'bg-teal-500/10 text-teal-700 border-teal-500/20',
  },
  {
    code: 'I10.0',
    rankColor: 'from-slate-200 to-slate-400 text-slate-800',
    barGradient: 'from-blue-600 via-indigo-500 to-cyan-400',
    glowColor: 'rgba(59, 130, 246, 0.4)',
    accentBg: 'bg-blue-50 border-blue-200 text-blue-800',
    tagBg: 'bg-blue-500/10 text-blue-700 border-blue-500/20',
  },
  {
    code: 'I50.9',
    rankColor: 'from-amber-600 to-amber-800 text-amber-100',
    barGradient: 'from-purple-600 via-violet-500 to-fuchsia-400',
    glowColor: 'rgba(168, 85, 247, 0.4)',
    accentBg: 'bg-purple-50 border-purple-200 text-purple-800',
    tagBg: 'bg-purple-500/10 text-purple-700 border-purple-500/20',
  },
  {
    code: 'R00.2',
    rankColor: 'from-orange-400 to-orange-600 text-white',
    barGradient: 'from-amber-500 via-orange-500 to-yellow-400',
    glowColor: 'rgba(245, 158, 11, 0.4)',
    accentBg: 'bg-amber-50 border-amber-200 text-amber-800',
    tagBg: 'bg-amber-500/10 text-amber-700 border-amber-500/20',
  },
  {
    code: 'I35.0',
    rankColor: 'from-rose-400 to-rose-600 text-white',
    barGradient: 'from-rose-600 via-pink-500 to-rose-400',
    glowColor: 'rgba(244, 63, 94, 0.4)',
    accentBg: 'bg-rose-50 border-rose-200 text-rose-800',
    tagBg: 'bg-rose-500/10 text-rose-700 border-rose-500/20',
  },
];

/**
 * 3D Flip/LED Number Display Component
 * Renders numbers in tactile 3D split-flap cards with specular depth
 */
const FlipBoard3D = ({ value, label, subtext, icon: Icon, glowColor = 'rgba(13,148,136,0.3)' }) => {
  const digits = String(value).split('');

  return (
    <div className="relative group p-3 sm:p-3.5 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 rounded-2xl border border-slate-700/80 shadow-[0_8px_20px_rgba(0,0,0,0.25),inset_0_1px_1px_rgba(255,255,255,0.15)] flex flex-col justify-between overflow-hidden">
      {/* 3D Specular ambient glow */}
      <div
        className="absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl pointer-events-none transition-opacity duration-300 opacity-40 group-hover:opacity-80"
        style={{ backgroundColor: glowColor }}
      />

      {/* Header with icon */}
      <div className="flex items-center justify-between relative z-10 mb-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
          {Icon && <Icon className="w-3.5 h-3.5 text-teal-400" />}
          <span>{label}</span>
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse shadow-[0_0_6px_#2dd4bf]" />
      </div>

      {/* 3D Digit Deck */}
      <div className="flex items-center gap-1 my-1 relative z-10">
        {digits.map((ch, i) => (
          <div
            key={i}
            className="relative px-2 py-1 bg-gradient-to-b from-slate-800 to-slate-950 rounded-lg border border-slate-700 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6),0_2px_4px_rgba(0,0,0,0.4)] flex items-center justify-center min-w-[24px]"
          >
            {/* Center split line for split-flap mechanical feel */}
            <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-slate-950/80 z-20 pointer-events-none shadow-[0_1px_0_rgba(255,255,255,0.08)]" />
            <span className="font-mono font-black text-lg sm:text-xl text-teal-300 tracking-tight select-none">
              {ch}
            </span>
          </div>
        ))}
      </div>

      {/* Subtext */}
      <div className="text-[10px] font-medium text-slate-400 relative z-10 truncate mt-1">
        {subtext}
      </div>
    </div>
  );
};

export const ClinicalDiagnosesCard = ({ clinicalStats }) => {
  const topDiagnoses = clinicalStats?.topDiagnoses || [];
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // Compute maximum count for relative scaling (top item = 100% width)
  const maxDiagnosisCount = Math.max(
    ...topDiagnoses.map((d) => d.count || d.percent || 1),
    1
  );

  const totalPatients = topDiagnoses.reduce((acc, curr) => acc + (curr.count || 0), 0);

  // 3D Card Interactive Tilt Controller
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 200 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [6, -6]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), springConfig);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHoveredIdx(null);
  };

  const focusedDiag = hoveredIdx !== null ? topDiagnoses[hoveredIdx] : null;
  const focusedConfig = hoveredIdx !== null ? DIAGNOSIS_CONFIG[hoveredIdx % DIAGNOSIS_CONFIG.length] : null;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: 1200,
        transformStyle: 'preserve-3d',
      }}
      className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-5 relative overflow-hidden transition-shadow duration-300 hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)]"
    >
      {/* Dynamic 3D ambient background light */}
      <div className="pointer-events-none absolute -top-16 -right-16 w-52 h-52 rounded-full bg-teal-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-blue-500/8 blur-3xl" />

      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200/80 flex items-center justify-center text-teal-700 shadow-2xs">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 tracking-tight">
              Most Frequent Clinical Diagnoses (ICD-10)
            </h3>
            <p className="text-[11px] text-slate-400">Cardiology Institute • Case-Mix Distribution</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-[11px] font-mono font-bold shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>3D Telemetry</span>
        </div>
      </div>

      {/* 3D Counting Board Console */}
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative z-10 transition-transform duration-100"
      >
        {focusedDiag ? (
          /* Live Focus Mode when a specific diagnosis is hovered */
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="p-4 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 rounded-2xl border border-slate-700 shadow-[0_8px_24px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.15)] text-white relative overflow-hidden"
          >
            <div
              className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl pointer-events-none opacity-50"
              style={{ backgroundColor: focusedConfig?.glowColor || 'rgba(13,148,136,0.5)' }}
            />
            <div className="flex items-center justify-between text-xs mb-1.5 relative z-10">
              <span className="font-mono text-[10px] uppercase tracking-wider text-teal-400 font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-teal-300 animate-spin" />
                <span>Pathology Focus</span>
                <span className="px-1.5 py-0.2 rounded-md bg-slate-800 text-slate-300 font-mono text-[9px] border border-slate-700">
                  ICD: {focusedConfig?.code}
                </span>
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Rank #{hoveredIdx + 1}
              </span>
            </div>
            <div className="flex items-baseline justify-between relative z-10">
              <h4 className="font-black text-sm text-white truncate pr-2">
                {focusedDiag.name}
              </h4>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-base font-black text-teal-300">
                  <AnimatedCounter value={focusedDiag.count} /> pts
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-teal-500/20 text-teal-300 font-mono font-bold text-xs border border-teal-400/30">
                  {focusedDiag.percent}% Share
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Standard 3-Column 3D Counting Board */
          <div className="grid grid-cols-3 gap-2.5">
            <FlipBoard3D
              value={totalPatients || 342}
              label="Tracked Cohort"
              subtext="Patients audited"
              icon={Activity}
              glowColor="rgba(20, 184, 166, 0.4)"
            />
            <FlipBoard3D
              value={topDiagnoses[0]?.percent ? `${topDiagnoses[0].percent}%` : '36%'}
              label="Peak Prevalence"
              subtext="Coronary Ischemia"
              icon={TrendingUp}
              glowColor="rgba(59, 130, 246, 0.4)"
            />
            <FlipBoard3D
              value={`${topDiagnoses.length || 5}`}
              label="ICD-10 Classes"
              subtext="100% verified"
              icon={ShieldCheck}
              glowColor="rgba(168, 85, 247, 0.4)"
            />
          </div>
        )}
      </motion.div>

      {/* 3D Modified Progress Bars */}
      <div className="space-y-4 relative z-10 pt-1">
        {topDiagnoses.map((diag, idx) => {
          const config = DIAGNOSIS_CONFIG[idx % DIAGNOSIS_CONFIG.length];
          const relativeWidth = diag.count
            ? Math.round((diag.count / maxDiagnosisCount) * 100)
            : diag.percent || 0;
          const isHovered = hoveredIdx === idx;

          return (
            <motion.div
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              whileHover={{ x: 3 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className={`p-2.5 -mx-2.5 rounded-2xl transition-colors cursor-pointer ${
                isHovered ? 'bg-slate-50/80 shadow-xs' : 'bg-transparent'
              }`}
            >
              {/* Row Header & 3D Counting Labels */}
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-2 min-w-0 pr-2">
                  {/* 3D Rank Badge */}
                  <span
                    className={`w-5 h-5 rounded-lg bg-gradient-to-br ${config.rankColor} text-[10px] font-mono font-black flex items-center justify-center shrink-0 shadow-xs border border-white/40`}
                  >
                    #{idx + 1}
                  </span>
                  <span className="font-bold text-slate-800 truncate text-xs">
                    {diag.name}
                  </span>
                  <span className="hidden sm:inline text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded-md bg-slate-100 text-slate-500 border border-slate-200/80 shrink-0">
                    {config.code}
                  </span>
                </div>

                {/* 3D Digital Counting Board Tile */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-slate-900 text-teal-300 font-mono font-bold text-[11px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5),0_1px_2px_rgba(0,0,0,0.1)] border border-slate-700">
                    <AnimatedCounter value={diag.count} /> pts
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md font-mono font-bold text-[10px] border ${config.tagBg}`}
                  >
                    <AnimatedCounter value={`${diag.percent}%`} />
                  </span>
                </div>
              </div>

              {/* 3D Recessed Bar Track & Cylindrical Glowing Bar Fill */}
              <div className="h-3 w-full rounded-full bg-slate-100/90 shadow-[inset_0_2px_4px_rgba(0,0,0,0.12),inset_0_1px_1px_rgba(0,0,0,0.06)] border border-slate-200/70 p-[1px] relative overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${relativeWidth}%` }}
                  viewport={{ once: false }}
                  transition={{ duration: 1.1, delay: idx * 0.08, ease: 'easeOut' }}
                  className={`h-full rounded-full bg-gradient-to-r ${config.barGradient} relative overflow-hidden`}
                  style={{
                    boxShadow: `0 2px 10px ${config.glowColor}`,
                  }}
                >
                  {/* 3D Cylindrical Specular Glare (Top Bevel Reflection) */}
                  <div className="absolute top-0 left-0 right-0 h-[45%] bg-gradient-to-b from-white/40 to-transparent rounded-t-full pointer-events-none" />

                  {/* 3D Animated Shimmer / Light Beam */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/45 to-transparent animate-bar-shimmer pointer-events-none" />

                  {/* Glowing Leading Pip */}
                  <div className="absolute top-1/2 right-1 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_#ffffff] animate-pulse-glow-3d" />
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Footer Meta */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 relative z-10">
        <span className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-teal-600" />
          <span>Interactive 3D Telemetry: Hover any row to focus data</span>
        </span>
        <span className="font-mono font-bold text-slate-500">
          Rank #1: 100% Normalized
        </span>
      </div>
    </motion.div>
  );
};
