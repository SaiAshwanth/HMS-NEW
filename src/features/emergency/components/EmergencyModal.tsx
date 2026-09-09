import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '../../../stores/uiStore';
import { HOSPITAL_INFO } from '../../../constants/hospital';
import {
  PhoneCall,
  Navigation,
  ShieldAlert,
  X,
  Clock,
  MapPin,
  Ambulance,
  HeartPulse,
  Activity,
  Radio,
} from 'lucide-react';

export const EmergencyModal: React.FC = () => {
  const { isEmergencyModalOpen, closeEmergencyModal } = useUIStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeEmergencyModal();
      }
    };

    if (isEmergencyModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isEmergencyModalOpen, closeEmergencyModal]);

  return (
    <AnimatePresence>
      {isEmergencyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeEmergencyModal}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            className="relative w-full max-w-2xl my-auto z-10 max-h-[92vh] flex flex-col bg-white rounded-2xl sm:rounded-3xl border border-rose-500/30 shadow-2xl overflow-hidden text-slate-900"
          >
            {/* Header */}
            <div className="px-5 pt-5 pb-3 sm:px-7 sm:pt-6 sm:pb-4 border-b border-rose-100/80 bg-gradient-to-r from-rose-50/80 via-white to-red-50/60 shrink-0 flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-600 text-white rounded-full text-[10px] sm:text-[11px] font-mono font-bold tracking-widest uppercase shadow-xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                </span>
                <ShieldAlert className="w-3.5 h-3.5 text-white shrink-0" />
                <span>07 / 24-7 LEVEL 1 TRAUMA & EMERGENCY DISPATCH</span>
              </div>

              <button
                type="button"
                onClick={closeEmergencyModal}
                className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
                aria-label="Close emergency modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content Body */}
            <div className="overflow-y-auto px-5 py-5 sm:px-7 sm:py-6 space-y-5 flex-1">
              <div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 uppercase font-sans leading-tight">
                  WHEN EVERY SECOND{' '}
                  <span className="bg-gradient-to-r from-rose-600 to-red-600 bg-clip-text text-transparent">
                    MATTERS MOST.
                  </span>
                </h2>

                <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                  Immediate emergency trauma & cardiac resuscitation with zero triage delay. Supported by mobile telemetry ambulances and dedicated 24/7 CT resuscitation bays.
                </p>
              </div>

              {/* Primary Emergency Call & Direction Actions */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-rose-50 via-red-50/60 to-rose-100/40 border border-rose-200/90 space-y-3.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-rose-800 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
                    Direct Trauma Dispatch Hotline
                  </span>
                  <span className="text-[10px] text-slate-500 font-bold uppercase bg-white px-2 py-0.5 rounded border border-rose-200">
                    Priority Response
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch gap-3 pt-1">
                  <a
                    href={`tel:${HOSPITAL_INFO.emergencyNumber}`}
                    className="flex-1 py-3.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-mono font-bold text-xs sm:text-sm uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2.5 rounded-xl shadow-md shadow-rose-600/25 active:scale-98 group text-center"
                  >
                    <PhoneCall className="w-4 h-4 group-hover:scale-110 transition-transform animate-bounce" />
                    <span>CALL EMERGENCY ({HOSPITAL_INFO.emergencyNumber})</span>
                  </a>

                  <a
                    href="#campus"
                    onClick={closeEmergencyModal}
                    className="py-3.5 px-4 bg-white border border-rose-200 text-rose-900 hover:bg-rose-50 font-mono font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2 rounded-xl shadow-2xs active:scale-98 text-center"
                  >
                    <Navigation className="w-4 h-4 text-rose-600" />
                    <span>GET EMERGENCY DIRECTIONS</span>
                  </a>
                </div>
              </div>

              {/* Emergency Protocol Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center gap-2 text-rose-600">
                    <Ambulance className="w-4 h-4" />
                    <span className="text-xs font-mono font-bold uppercase text-slate-900">Mobile ICU Fleet</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-sans leading-normal">
                    Advanced life support with satellite ECG telemetry & paramedics.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center gap-2 text-rose-600">
                    <HeartPulse className="w-4 h-4" />
                    <span className="text-xs font-mono font-bold uppercase text-slate-900">Code STEMI & Stroke</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-sans leading-normal">
                    Door-to-balloon & thrombolysis protocols under 45 minutes.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center gap-2 text-rose-600">
                    <Activity className="w-4 h-4" />
                    <span className="text-xs font-mono font-bold uppercase text-slate-900">Zero Triage Delay</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-sans leading-normal">
                    Immediate resuscitation bays with dedicated trauma surgeons on duty.
                  </p>
                </div>
              </div>

              {/* Location & Access Notice */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Gate 1, Emergency Pavilion (Direct Ambulance Ramp)</span>
                </div>
                <div className="flex items-center gap-1.5 text-teal-800 font-bold">
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  <span>Open 24/7 • 365 Days</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
