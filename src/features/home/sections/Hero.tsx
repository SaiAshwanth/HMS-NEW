import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useUIStore } from '../../../stores/uiStore';
import { HeroHeart3D, ORBITING_ORGANS } from '../../../components/visual/HeroHeart3D';
import { ScrollBackgroundText } from '../../../components/motion/ScrollBackgroundText';
import {
  ArrowRight,
  Users,
  Shield,
  Heart,
  TrendingUp,
} from 'lucide-react';

interface OrganMetric {
  label: string;
  value: string;
  unit: string;
  status: string;
}

const ORGAN_METRICS: Record<string, { title: string; subtitle: string; metrics: OrganMetric[] }> = {
  heart: {
    title: 'CARDIAC TELEMETRY',
    subtitle: 'Myocardial Synapse & Vascular Rhythm',
    metrics: [
      { label: 'HEART RATE', value: '72', unit: 'bpm', status: 'Optimal' },
      { label: 'BLOOD PRESSURE', value: '120/80', unit: 'mmHg', status: 'Normotensive' },
      { label: 'EJECTION FRACTION', value: '64', unit: '%', status: 'Strong' },
      { label: 'CARDIAC OUTPUT', value: '5.2', unit: 'L/min', status: 'Ideal' },
    ],
  },
  brain: {
    title: 'NEURAL MONITOR',
    subtitle: 'Cerebral Hemodynamics & Synaptic Sync',
    metrics: [
      { label: 'ALPHA RHYTHM', value: '14.8', unit: 'Hz', status: 'Synchronized' },
      { label: 'NEURAL VELOCITY', value: '118', unit: 'm/s', status: 'Peak' },
      { label: 'CEREBRAL PERFUSION', value: '52', unit: 'mL/100g', status: 'Optimal' },
      { label: 'COGNITIVE INDEX', value: '99.4', unit: '%', status: 'Coherent' },
    ],
  },
  lungs: {
    title: 'PULMONARY BIO-SCAN',
    subtitle: 'Gas Exchange & Alveolar Dynamics',
    metrics: [
      { label: 'OXYGEN SAT (SpO₂)', value: '99', unit: '%', status: 'Optimal' },
      { label: 'RESPIRATORY RATE', value: '15', unit: 'bpm', status: 'Eupneic' },
      { label: 'TIDAL VOLUME', value: '520', unit: 'mL', status: 'Standard' },
      { label: 'PEAK FLOW', value: '580', unit: 'L/min', status: 'Clear' },
    ],
  },
  liver: {
    title: 'HEPATIC FUNCTION',
    subtitle: 'Metabolic Detoxification & Synthesis',
    metrics: [
      { label: 'ALANINE AMINO (ALT)', value: '22', unit: 'U/L', status: 'Healthy' },
      { label: 'ASPARTATE (AST)', value: '24', unit: 'U/L', status: 'Normal' },
      { label: 'SERUM ALBUMIN', value: '4.6', unit: 'g/dL', status: 'Optimal' },
      { label: 'METABOLIC EFFICIENCY', value: '98.5', unit: '%', status: 'Balanced' },
    ],
  },
  kidney: {
    title: 'RENAL FILTRATION',
    subtitle: 'Glomerular Clearance & Fluid Balance',
    metrics: [
      { label: 'eGFR CLEARANCE', value: '>90', unit: 'mL/min', status: 'Stage 1 Peak' },
      { label: 'SERUM CREATININE', value: '0.88', unit: 'mg/dL', status: 'Optimal' },
      { label: 'ELECTROLYTE SYNC', value: '99.8', unit: '%', status: 'Homeostatic' },
      { label: 'HYDRO-HOMEOSTASIS', value: '100', unit: '%', status: 'Stable' },
    ],
  },
  spine: {
    title: 'ORTHOPEDIC & NEURAL AXIS',
    subtitle: 'Spinal Biomechanics & Axonal Conduction',
    metrics: [
      { label: 'AXIAL ALIGNMENT', value: '100', unit: '%', status: 'Neutral' },
      { label: 'NEURAL CONDUCTION', value: '1.8', unit: 'ms', status: 'Instant' },
      { label: 'DISC HYDRATION', value: '96', unit: '%', status: 'Resilient' },
      { label: 'MOTOR RESPONSE', value: 'Intact', unit: '', status: 'Reflexive' },
    ],
  },
};

export const HeroSection: React.FC = () => {
  const { openAppointmentModal, setCursorMode } = useUIStore();
  const [selectedOrganId, setSelectedOrganId] = useState<string | null>(null);
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const textYProgress = useTransform(scrollYProgress, [0, 1], [0, -60]);

  // Live heart rate micro-fluctuation for stats display
  const [bpm, setBpm] = useState(72);
  useEffect(() => {
    const interval = setInterval(() => {
      setBpm(() => 70 + Math.floor(Math.random() * 5));
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  const activeMetrics = selectedOrganId ? ORGAN_METRICS[selectedOrganId] : null;
  const currentOrganDef = selectedOrganId ? ORBITING_ORGANS.find((o) => o.id === selectedOrganId) : null;

  return (
    <section
      ref={heroRef}
      id="hero"
      onClick={(e) => {
        const target = e.target as HTMLElement | null;
        if (target && !target.closest('button') && !target.closest('a') && !target.closest('[data-interactive="true"]')) {
          setSelectedOrganId(null);
        }
      }}
      className="relative min-h-screen w-full flex flex-col justify-between pt-24 pb-6 overflow-hidden bg-slate-50 text-slate-900 selection:bg-teal-500 selection:text-white"
    >
      {/* 3D Animated Anatomical Flesh Human Body & Orbiting Organs Canvas */}
      <HeroHeart3D
        scrollProgress={0}
        activeOrganId={selectedOrganId}
        onSelectOrgan={(id) => setSelectedOrganId(id)}
      />

      {/* Kinetic Background Scrolling Watermark Text */}
      <ScrollBackgroundText text="LUNAR HOSPITALS • MEDICINE REIMAGINED" direction="right" topOffset="top-36" />

      {/* Soft Vignette / Lighting Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-50/95 via-slate-50/50 to-transparent pointer-events-none z-0" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-50/80 pointer-events-none z-0" />

      {/* FLOATING TELEMETRY & BACKGROUND WATERMARKS (Right & Center Background) */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile Top Subtle Telemetry Pill */}
        <div className="lg:hidden absolute top-20 right-4 flex items-center gap-2 text-[9px] font-mono tracking-[0.15em] text-slate-500 uppercase bg-white/70 backdrop-blur-sm px-2.5 py-1 rounded-full border border-slate-200/60">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
          <span>PRECISION • CARE</span>
        </div>

        {/* Top Center Subtle Brand Stamp */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 0.6, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="absolute top-28 left-[38%] hidden lg:flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] text-slate-400 font-medium uppercase"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
          <span>PRECISION • CARE • INNOVATION</span>
        </motion.div>

        {/* Dynamic Organ Biometric Telemetry Box (Desktop Bottom Right) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          data-interactive="true"
          className="absolute bottom-16 right-8 hidden lg:block bg-white/95 backdrop-blur-md border border-slate-200/90 p-4 rounded-2xl shadow-xl text-[11px] font-mono text-slate-700 min-w-[260px] pointer-events-auto"
        >
          {currentOrganDef && activeMetrics ? (
            <>
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200/80">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full animate-pulse"
                    style={{ backgroundColor: currentOrganDef.accentHex }}
                  />
                  <span className="font-bold text-slate-900 tracking-wider text-[11px]">
                    {activeMetrics.title}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedOrganId(null)}
                  className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider text-white hover:opacity-80 transition-opacity cursor-pointer"
                  style={{ backgroundColor: currentOrganDef.accentHex }}
                  title="Click to deselect"
                >
                  ✕ {currentOrganDef.department}
                </button>
              </div>

              <div className="space-y-1.5">
                {activeMetrics.metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center py-1 border-b border-slate-100/80 text-[10px]"
                  >
                    <span className="text-slate-500">{m.label}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900">
                        {m.label.includes('HEART RATE') ? bpm : m.value} {m.unit}
                      </span>
                      <span className="text-[9px] text-emerald-600 bg-emerald-50 px-1 rounded font-semibold">
                        {m.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400">
                <span>3D ANATOMICAL FEED</span>
                <span className="text-teal-600 font-bold">CLICK TO CLEAR</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200/80">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse" />
                  <span className="font-bold text-slate-900 tracking-wider text-[11px]">
                    ANATOMICAL BIO-SCAN
                  </span>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider bg-teal-700 text-white">
                  STANDBY
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed font-sans py-1">
                Click on any orbiting organ or system chip to activate real-time telemetry diagnostics and anatomical guidance.
              </p>
              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400">
                <span>SYSTEM SCANNER</span>
                <span className="text-teal-600 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                  READY
                </span>
              </div>
            </>
          )}
        </motion.div>

        {/* Bottom Right Corner Watermark */}
        <div className="absolute bottom-6 right-10 hidden lg:block text-right text-[10px] font-mono tracking-[0.2em] text-slate-400 uppercase font-light">
          A BRIGHTER, HEALTHIER YOU
        </div>
      </div>

      {/* MAIN CONTAINER (Left Editorial Column) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full my-auto pt-2 pb-10">
        <motion.div style={{ y: textYProgress }} className="max-w-2xl space-y-5">
          {/* Eyebrow Label with Dash Accent */}
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex items-center gap-3"
          >
            <div className="flex flex-col">
              <span className="text-[11px] font-mono tracking-[0.25em] text-slate-900 font-bold uppercase">
                LUNAR HOSPITALS
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono tracking-[0.2em] text-teal-800 font-semibold uppercase">
                  ADVANCED MULTISPECIALITY CARE
                </span>
                <span className="w-8 h-[1px] bg-slate-400 inline-block" />
              </div>
            </div>
          </motion.div>

          {/* Headline Matching Exact Typography */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15 }}
            className="space-y-1"
          >
            <h1 className="font-sans font-extrabold text-5xl sm:text-6xl lg:text-[70px] tracking-tight leading-[0.98] text-[#0F172A] uppercase">
              MEDICINE,
              <br />
              REIMAGINED
              <br />
              <span className="text-[#0F172A]">AROUND YOU.</span>
            </h1>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-slate-600 text-base sm:text-lg font-normal max-w-lg leading-relaxed pt-0.5"
          >
            World-class anatomical expertise. Human-first care.
            <br />
            Explore real-time vital systems and personalized medicine.
          </motion.p>

          {/* Interactive Anatomical Organ Selector Chips */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="pt-1 flex flex-wrap items-center gap-2 max-w-xl"
          >
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold mr-1">
              FOCUS SYSTEM:
            </span>
            {ORBITING_ORGANS.map((organ) => {
              const isSelected = selectedOrganId === organ.id;
              return (
                <button
                  key={organ.id}
                  onClick={() => setSelectedOrganId(isSelected ? null : organ.id)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase transition-all duration-200 cursor-pointer flex items-center gap-1.5 border shadow-2xs ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 ring-2 ring-teal-500/40 shadow-sm scale-105'
                      : 'bg-white/80 hover:bg-white text-slate-700 border-slate-200/90 hover:border-slate-300'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: organ.accentHex }}
                  />
                  <span>{organ.badgeLabel}</span>
                </button>
              );
            })}
          </motion.div>

          {/* Pill Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <button
              onClick={() => openAppointmentModal()}
              onMouseEnter={() => setCursorMode('book')}
              onMouseLeave={() => setCursorMode('default')}
              className="px-7 py-3.5 bg-[#1B494D] hover:bg-[#13383C] text-white font-mono text-[11px] font-bold uppercase tracking-[0.15em] transition-all duration-300 cursor-pointer shadow-md flex items-center gap-3 rounded-full group"
            >
              <span>BOOK AN APPOINTMENT</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </button>

            <a
              href="#at-a-glance"
              onMouseEnter={() => setCursorMode('explore')}
              onMouseLeave={() => setCursorMode('default')}
              className="px-7 py-3.5 bg-white/90 hover:bg-slate-100 border border-slate-300 text-slate-800 font-mono text-[11px] font-bold uppercase tracking-[0.15em] transition-all duration-300 cursor-pointer flex items-center gap-3 rounded-full group shadow-2xs"
            >
              <span>EXPLORE LUNAR</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-600 transition-transform group-hover:translate-x-1" />
            </a>
          </motion.div>

          {/* Mobile/Tablet Live Vitals Diagnostic Telemetry Box (Active when organ selected) */}
          {currentOrganDef && activeMetrics && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              data-interactive="true"
              className="lg:hidden bg-white/90 backdrop-blur-md border border-slate-200/90 p-3.5 rounded-xl shadow-sm text-[11px] font-mono text-slate-700 max-w-md"
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                <span className="flex items-center gap-2 text-teal-800">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                  </span>
                  <span>{activeMetrics.title}</span>
                </span>
                <button
                  onClick={() => setSelectedOrganId(null)}
                  className="text-[9px] px-1.5 py-0.5 rounded font-bold text-white uppercase cursor-pointer"
                  style={{ backgroundColor: currentOrganDef.accentHex }}
                >
                  ✕ {currentOrganDef.department}
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                {activeMetrics.metrics.map((m, idx) => (
                  <div key={idx} className="p-2 bg-slate-50/90 rounded-lg border border-slate-100">
                    <div className="text-[8px] text-slate-400 uppercase truncate">{m.label}</div>
                    <div className="font-bold text-slate-900 text-xs mt-0.5">
                      {m.label.includes('HEART RATE') ? bpm : m.value}{' '}
                      {m.unit && <span className="text-[8px] text-slate-400 font-normal">{m.unit}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 4 Feature Badges Row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-200/80 max-w-xl"
          >
            <div className="flex items-center gap-2.5 pr-2 sm:border-r border-slate-200">
              <Users className="w-4 h-4 text-slate-700 shrink-0" />
              <span className="text-[11px] font-medium text-slate-700 leading-tight">
                Expert<br />Specialists
              </span>
            </div>

            <div className="flex items-center gap-2.5 pr-2 sm:border-r border-slate-200">
              <Shield className="w-4 h-4 text-slate-700 shrink-0" />
              <span className="text-[11px] font-medium text-slate-700 leading-tight">
                Advanced<br />Technology
              </span>
            </div>

            <div className="flex items-center gap-2.5 pr-2 sm:border-r border-slate-200">
              <Heart className="w-4 h-4 text-slate-700 shrink-0" />
              <span className="text-[11px] font-medium text-slate-700 leading-tight">
                Compassionate<br />Patient Care
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <TrendingUp className="w-4 h-4 text-slate-700 shrink-0" />
              <span className="text-[11px] font-medium text-slate-700 leading-tight">
                Better<br />Tomorrows
              </span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* BOTTOM BLUEPRINT LINE & FOOTER STRIP */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 pt-4 border-t border-slate-200/60 flex items-center justify-between">
        <div className="flex items-center gap-3 text-[10px] font-mono tracking-[0.2em] text-slate-500 uppercase font-medium">
          <span className="w-6 h-[1px] bg-slate-400" />
          <span>PEOPLE</span>
          <span className="text-slate-300">|</span>
          <span>SCIENCE</span>
          <span className="text-slate-300">|</span>
          <span>A HEALTHIER TOMORROW</span>
        </div>
      </div>
    </section>
  );
};
