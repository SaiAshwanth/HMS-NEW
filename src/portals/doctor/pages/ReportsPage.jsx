import React from 'react';
import { motion } from 'framer-motion';
import { useDoctorStore } from '../stores/useDoctorStore';
import { StatCard } from '../components/common/StatCard';
import { AnimatedCounter } from '../components/common/AnimatedCounter';
import {
  BarChart3,
  TrendingUp,
  Clock,
  Heart,
  Users,
  Activity,
  CheckCircle2,
  Calendar,
  Award,
  Zap,
} from 'lucide-react';

export const ReportsPage = () => {
  const { clinicalStats, activeDoctor } = useDoctorStore();

  const totalVolume =
    clinicalStats.breakdown.opdConsultations +
    clinicalStats.breakdown.ipdRounds +
    clinicalStats.breakdown.emergencyCases;

  const opdPercent = Math.round(
    (clinicalStats.breakdown.opdConsultations / totalVolume) * 100
  );
  const ipdPercent = Math.round(
    (clinicalStats.breakdown.ipdRounds / totalVolume) * 100
  );
  const emergencyPercent = Math.round(
    (clinicalStats.breakdown.emergencyCases / totalVolume) * 100
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Clinical Reports & Performance Analytics
          </h1>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
            Sep 2026 Audit
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Physician workload metrics, consultation efficiency, case-mix distribution, and patient satisfaction ratings
        </p>
      </div>

      {/* KPI Overview Cards (Automated Count-Up via StatCard) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Monthly Consultations"
          value={clinicalStats.monthlyConsultations}
          badgeText="+14% vs Aug"
          badgeType="teal"
          icon={Users}
          subtitle="Outpatient and inpatient combined load"
        />

        <StatCard
          title="Avg Consultation Time"
          value={`${clinicalStats.averageConsultationTimeMins}m`}
          badgeText="Optimal Pace"
          badgeType="indigo"
          icon={Clock}
          subtitle="Target threshold: 15-20 mins per patient"
        />

        <StatCard
          title="Patient Satisfaction"
          value={`${clinicalStats.patientSatisfactionPercent}%`}
          badgeText="Top 2% Hospital"
          badgeType="teal"
          icon={Heart}
          subtitle="Based on post-consultation digital feedback"
        />

        <StatCard
          title="Appointment Completion"
          value={`${clinicalStats.completionRatePercent}%`}
          badgeText="Low No-Show"
          badgeType="amber"
          icon={CheckCircle2}
          subtitle="4 cancellations out of 342 scheduled"
        />
      </div>

      {/* Patient Load Distribution & Top Diagnoses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Patient Load Distribution */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-5">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Clinical Workload Breakdown (This Month)
              </h3>
              <p className="text-xs text-slate-400">
                Total Cases:{' '}
                <strong className="text-slate-700">
                  <AnimatedCounter value={totalVolume} />
                </strong>
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-xl border border-teal-200 shadow-2xs">
              <AnimatedCounter value={`${clinicalStats.emergencyResponseAvgMins}m`} /> Emergency Avg
            </span>
          </div>

          {/* Progress Stack Bar with Scroll-Triggered Animation */}
          <div>
            <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden flex">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${opdPercent}%` }}
                viewport={{ once: false }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
                className="bg-teal-700 h-full"
                title={`OPD: ${opdPercent}%`}
              />
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${ipdPercent}%` }}
                viewport={{ once: false }}
                transition={{ duration: 1.1, delay: 0.1, ease: 'easeOut' }}
                className="bg-sky-500 h-full"
                title={`IPD: ${ipdPercent}%`}
              />
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${emergencyPercent}%` }}
                viewport={{ once: false }}
                transition={{ duration: 1.1, delay: 0.2, ease: 'easeOut' }}
                className="bg-rose-500 h-full"
                title={`Emergency: ${emergencyPercent}%`}
              />
            </div>

            <div className="flex items-center justify-between mt-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-700" />
                <span className="font-semibold text-slate-700">
                  OPD Clinic (<AnimatedCounter value={clinicalStats.breakdown.opdConsultations} /> / <AnimatedCounter value={`${opdPercent}%`} />)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                <span className="font-semibold text-slate-700">
                  IPD Rounds (<AnimatedCounter value={clinicalStats.breakdown.ipdRounds} /> / <AnimatedCounter value={`${ipdPercent}%`} />)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="font-semibold text-slate-700">
                  Casualty (<AnimatedCounter value={clinicalStats.breakdown.emergencyCases} /> / <AnimatedCounter value={`${emergencyPercent}%`} />)
                </span>
              </div>
            </div>
          </div>

          {/* Quality Badges */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 bg-teal-50/50 rounded-2xl border border-teal-100">
              <div className="flex items-center gap-2 mb-1">
                <Award className="w-4 h-4 text-teal-700" />
                <span className="text-xs font-bold text-teal-950">Clinical Excellence</span>
              </div>
              <p className="text-[11px] text-slate-600">
                <strong className="text-teal-900"><AnimatedCounter value="0%" /></strong> 30-day post-PCI readmissions recorded this quarter.
              </p>
            </div>

            <div className="p-3.5 bg-purple-50/50 rounded-2xl border border-purple-100">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="w-4 h-4 text-purple-700" />
                <span className="text-xs font-bold text-purple-950">Door-to-Balloon</span>
              </div>
              <p className="text-[11px] text-slate-600">
                Average Primary PCI time: <strong className="text-purple-800"><AnimatedCounter value="42 minutes" /></strong> (Standard &lt; 90m).
              </p>
            </div>
          </div>
        </div>

        {/* Top 5 Diagnoses Case-Mix */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <h3 className="text-sm font-black text-slate-900">
              Most Frequent Clinical Diagnoses (ICD-10)
            </h3>
            <span className="text-xs text-slate-400">Cardiology Institute</span>
          </div>

          <div className="space-y-3.5">
            {clinicalStats.topDiagnoses.map((diag, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">{diag.name}</span>
                  <span className="font-mono text-slate-500 font-semibold">
                    <AnimatedCounter value={diag.count} /> patients (<AnimatedCounter value={`${diag.percent}%`} />)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${diag.percent}%` }}
                    viewport={{ once: false }}
                    transition={{ duration: 1, delay: idx * 0.08, ease: 'easeOut' }}
                    className="h-full bg-teal-700 rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
