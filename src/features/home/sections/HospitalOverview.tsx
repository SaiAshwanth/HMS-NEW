import React from 'react';
import { AnimatedNumber } from '../../../components/ui/AnimatedNumber';
import { ScrollBackgroundText } from '../../../components/motion/ScrollBackgroundText';
import { ScrollSlideIn } from '../../../components/motion/ScrollSlideIn';
import { motion } from 'framer-motion';

export const HospitalOverviewSection: React.FC = () => {
  const METRICS = [
    { number: 38, suffix: '', label: 'MEDICAL SPECIALITIES', description: 'Multispeciality clinical faculties led by board-certified chairs.', color: 'from-teal-500 to-emerald-600', badge: 'bg-teal-100 text-teal-800' },
    { number: 120, suffix: '+', label: 'SPECIALIST CONSULTANTS', description: 'Consultant physicians with extensive international subspeciality training.', color: 'from-cyan-500 to-blue-600', badge: 'bg-cyan-100 text-cyan-800' },
    { number: 250, suffix: '+', label: 'INPATIENT BEDS', description: 'Includes 50 acoustic private ICU suites with HEPA laminar filtration.', color: 'from-emerald-500 to-teal-600', badge: 'bg-emerald-100 text-emerald-800' },
    { number: 24, suffix: ' / 7', label: 'EMERGENCY & TRAUMA CARE', description: 'Immediate level 1 resuscitation with zero triage delay.', color: 'from-rose-500 to-pink-600', badge: 'bg-rose-100 text-rose-800' },
  ];

  return (
    <section id="at-a-glance" className="py-24 bg-gradient-to-b from-[#FAFBF8] via-[#F0FDFA] to-[#FAFBF8] text-slate-900 relative z-10 border-t border-teal-500/20 overflow-hidden">
      {/* Background Horizontal Kinetic Scrolling Text */}
      <ScrollBackgroundText text="LUNAR HOSPITALS • HEALTHCARE ENGINEERING" direction="left" topOffset="top-12" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <ScrollSlideIn from="left" className="mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-widest text-teal-800 font-bold uppercase mb-2 px-3 py-1 bg-teal-100/90 rounded-full border border-teal-300">
            <span>01 / HOSPITAL AT A GLANCE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 uppercase font-sans leading-tight max-w-3xl">
            HEALTHCARE ENGINEERING BUILT AROUND{' '}
            <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
              LIFE.
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-xl">
            A next-generation multispeciality medical institution uniting high-acuity surgical infrastructure with deep patient empathy.
          </p>
        </ScrollSlideIn>

        {/* 4 Parallel Vertical Cards in a Single Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {METRICS.map((metric, idx) => (
            <ScrollSlideIn
              key={metric.label}
              from="bottom"
              delay={idx * 0.1}
            >
              <motion.div
                whileHover={{ scale: 1.03, y: -6 }}
                className="p-6 sm:p-7 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl flex flex-col justify-between h-full group hover:border-teal-400 hover:shadow-xl hover:shadow-teal-500/10 transition-all shadow-md relative overflow-hidden min-h-[300px]"
              >
                {/* Subtle Color Strip Top Border */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${metric.color}`} />

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-mono text-slate-400 font-bold">0{idx + 1}</span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${metric.badge}`}>
                    ACTIVE UNIT
                  </span>
                </div>

                <div className="my-auto py-3">
                  <div className={`text-4xl sm:text-5xl font-extrabold font-mono tracking-tight leading-none bg-gradient-to-r ${metric.color} bg-clip-text text-transparent`}>
                    <AnimatedNumber value={metric.number} suffix={metric.suffix} />
                  </div>
                  <div className="text-sm sm:text-base font-bold tracking-wide uppercase text-slate-900 mt-3 leading-snug">
                    {metric.label}
                  </div>
                </div>

                <p className="font-body-editorial text-xs text-slate-600 font-normal leading-relaxed border-t border-slate-100 pt-3">
                  {metric.description}
                </p>
              </motion.div>
            </ScrollSlideIn>
          ))}
        </div>
      </div>
    </section>
  );
};

