import React from 'react';
import type { VisitStep } from '../../../types/common';
import { ScrollBackgroundText } from '../../../components/motion/ScrollBackgroundText';
import { ScrollSlideIn } from '../../../components/motion/ScrollSlideIn';
import {
  Car,
  QrCode,
  Stethoscope,
  Cpu,
  FileCheck2,
  Smartphone,
  Footprints,
  Clock,
  MapPin,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface EnhancedVisitStep extends VisitStep {
  icon: React.ComponentType<{ className?: string }>;
}

const VISIT_STEPS: EnhancedVisitStep[] = [
  {
    step: '01',
    time: '09:20 AM',
    title: 'ARRIVE',
    subtitle: 'Valet & Main Atrium Entry',
    description: 'Automated underground parking check-in with greeter assistance at Central Atrium.',
    location: 'Central Atrium Level 0',
    icon: Car,
  },
  {
    step: '02',
    time: '09:32 AM',
    title: 'CHECK-IN',
    subtitle: 'Digital Kiosk Triage',
    description: 'Instant contactless registration via mobile token or biometric kiosk with zero waiting queue.',
    location: 'Pavilion Block B Desk',
    icon: QrCode,
  },
  {
    step: '03',
    time: '09:47 AM',
    title: 'CONSULT',
    subtitle: 'Specialist Evaluation',
    description: 'Comprehensive consultation in acoustic private rooms with senior clinical chair physician.',
    location: 'Outpatient Clinic 204',
    icon: Stethoscope,
  },
  {
    step: '04',
    time: '10:25 AM',
    title: 'DIAGNOSTICS',
    subtitle: '3.0T MRI & Rapid Lab',
    description: 'Priority radiologic imaging or lab blood specimen collection processed within 45 minutes.',
    location: 'Wing C Diagnostic Lab',
    icon: Cpu,
  },
  {
    step: '05',
    time: '11:10 AM',
    title: 'CARE PLAN',
    subtitle: 'Multidisciplinary Review',
    description: 'Review diagnostic results with consulting doctor and receive tailored treatment strategy.',
    location: 'Briefing Lounge Suite 3',
    icon: FileCheck2,
  },
  {
    step: '06',
    time: '11:35 AM',
    title: 'FOLLOW-UP',
    subtitle: 'Digital Telemetry Sync',
    description: 'Discharge with digital medical records synced to patient app for continuous remote tracking.',
    location: 'Mobile Health Portal',
    icon: Smartphone,
  },
];

export const VisitReimaginedSection: React.FC = () => {
  return (
    <section className="py-16 sm:py-20 bg-gradient-to-b from-[#FAFBF8] via-[#F4F9F6] to-[#FAFBF8] text-slate-900 relative z-10 border-t border-teal-500/20 overflow-hidden">
      <ScrollBackgroundText
        text="FRICTIONLESS PATIENT JOURNEY • DIGITAL CARE RECEPTION"
        direction="right"
        topOffset="top-3"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Header */}
        <ScrollSlideIn from="left" className="mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-widest text-teal-800 font-bold uppercase mb-2 px-3 py-1 bg-teal-100/90 rounded-full border border-teal-300">
            <Footprints className="w-3.5 h-3.5 text-teal-700" />
            <span>07 / FRICTIONLESS PATIENT JOURNEY</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 uppercase font-sans leading-tight max-w-3xl">
            YOUR VISIT,{' '}
            <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
              REIMAGINED.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-xl">
            A frictionless clinical journey engineered for clarity, zero wasted time, and compassionate coordination.
          </p>
        </ScrollSlideIn>

        {/* 6 Step Interactive Continuous Flow */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {VISIT_STEPS.map((step, idx) => {
            const StepIcon = step.icon;

            return (
              <ScrollSlideIn key={step.step} from="bottom" delay={idx * 0.08}>
                <motion.div
                  whileHover={{ y: -6, scale: 1.02 }}
                  className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-teal-400 transition-all duration-300 flex flex-col justify-between h-full relative group min-h-[300px]"
                >
                  {/* Top Header Row */}
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200/80 text-teal-700 flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-colors">
                        <StepIcon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-mono font-black text-slate-300 group-hover:text-teal-600 transition-colors">
                        0{idx + 1}
                      </span>
                    </div>

                    {/* Time & Title */}
                    <div className="mt-3">
                      <div className="flex items-center gap-1 text-[10px] font-mono text-teal-800 font-bold">
                        <Clock className="w-3 h-3 text-teal-600" />
                        <span>{step.time}</span>
                      </div>

                      <h3 className="text-base font-extrabold uppercase tracking-tight text-slate-900 mt-1 font-sans group-hover:text-teal-700 transition-colors">
                        {step.title}
                      </h3>

                      <p className="text-[11px] font-mono text-slate-500 font-medium mt-0.5">
                        {step.subtitle}
                      </p>

                      <p className="text-xs text-slate-600 font-sans mt-2 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  {/* Location Footer */}
                  <div className="pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
                    <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                    <span className="truncate">{step.location}</span>
                  </div>
                </motion.div>
              </ScrollSlideIn>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default VisitReimaginedSection;

