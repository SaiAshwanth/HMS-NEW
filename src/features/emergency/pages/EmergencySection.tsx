import React from 'react';
import { HOSPITAL_INFO } from '../../../constants/hospital';
import { PhoneCall, Navigation, ShieldAlert } from 'lucide-react';

export const EmergencySection: React.FC = () => {
  return (
    <section id="emergency" className="py-16 sm:py-20 bg-gradient-to-r from-rose-50/90 via-red-50/80 to-amber-50/70 text-slate-900 relative z-20 border-y border-rose-200 overflow-hidden shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl space-y-6">

          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-rose-600 text-white rounded-full text-[11px] font-mono font-bold tracking-widest uppercase shadow-sm">
            <ShieldAlert className="w-3.5 h-3.5 text-white" />
            <span>07 / 24-7 LEVEL 1 TRAUMA & EMERGENCY DISPATCH</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 uppercase font-sans leading-tight">
            WHEN EVERY SECOND <span className="bg-gradient-to-r from-rose-600 to-red-600 bg-clip-text text-transparent">MATTERS MOST.</span>
          </h2>

          <p className="text-sm sm:text-base text-slate-700 font-normal max-w-2xl leading-relaxed">
            Immediate emergency trauma & cardiac resuscitation with zero triage delay. Supported by mobile telemetry ambulances and dedicated 24/7 CT resuscitation bays.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href={`tel:${HOSPITAL_INFO.emergencyNumber}`}
              className="px-6 py-3.5 bg-rose-600 hover:bg-rose-700 text-white font-mono font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2.5 rounded-xl shadow-md shadow-rose-600/20 group active:scale-95"
            >
              <PhoneCall className="w-4 h-4 group-hover:scale-110 transition-transform animate-pulse" />
              <span>CALL EMERGENCY ({HOSPITAL_INFO.emergencyNumber})</span>
            </a>

            <a
              href="#campus"
              className="px-6 py-3.5 bg-white border border-rose-200 text-rose-900 font-mono font-bold text-xs uppercase tracking-wider hover:bg-rose-50 transition-colors cursor-pointer flex items-center gap-2 rounded-xl shadow-xs active:scale-95"
            >
              <Navigation className="w-4 h-4 text-rose-600" />
              <span>GET EMERGENCY DIRECTIONS</span>
            </a>
          </div>

        </div>
      </div>
    </section>
  );
};

