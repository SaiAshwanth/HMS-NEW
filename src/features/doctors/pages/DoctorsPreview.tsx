import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DOCTORS_DATA } from '../data/doctors';
import { useUIStore } from '../../../stores/uiStore';
import { ScrollBackgroundText } from '../../../components/motion/ScrollBackgroundText';
import { ScrollSlideIn } from '../../../components/motion/ScrollSlideIn';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Star,
  Play,
  Pause,
  Clock,
  Award,
  ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';

// Department color themes matching the Aurelia Nova design system
interface DeptTheme {
  primary: string;
  badgeBg: string;
  border: string;
  glow: string;
  accentText: string;
  accentColor: string;
}

const DEPARTMENTS = [
  { id: 'all', label: 'ALL FACULTIES', iconColor: '#0D9488' },
  { id: 'cardiology', label: 'CARDIOLOGY', iconColor: '#E11D48' },
  { id: 'neurology', label: 'NEUROLOGY', iconColor: '#4F46E5' },
  { id: 'orthopaedics', label: 'ORTHOPAEDICS', iconColor: '#0D9488' },
  { id: 'obstetrics', label: 'OBSTETRICS', iconColor: '#EC4899' },
  { id: 'gastroenterology', label: 'GASTROENTEROLOGY', iconColor: '#D97706' },
  { id: 'paediatrics', label: 'PAEDIATRICS', iconColor: '#06B6D4' },
  { id: 'emergency', label: 'EMERGENCY', iconColor: '#DC2626' },
  { id: 'oncology', label: 'ONCOLOGY', iconColor: '#7C3AED' },
];

const DEPT_THEMES: Record<string, DeptTheme> = {
  cardiology: {
    primary: 'from-rose-500 to-red-600',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
    border: 'border-rose-200 hover:border-rose-300',
    glow: 'rgba(244, 63, 94, 0.12)',
    accentText: 'text-rose-600',
    accentColor: '#E11D48',
  },
  neurology: {
    primary: 'from-indigo-500 to-purple-600',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    border: 'border-indigo-200 hover:border-indigo-300',
    glow: 'rgba(99, 102, 241, 0.12)',
    accentText: 'text-indigo-600',
    accentColor: '#4F46E5',
  },
  orthopaedics: {
    primary: 'from-teal-500 to-emerald-600',
    badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
    border: 'border-teal-200 hover:border-teal-300',
    glow: 'rgba(13, 148, 136, 0.12)',
    accentText: 'text-teal-600',
    accentColor: '#0D9488',
  },
  obstetrics: {
    primary: 'from-pink-500 to-rose-500',
    badgeBg: 'bg-pink-50 text-pink-700 border-pink-200',
    border: 'border-pink-200 hover:border-pink-300',
    glow: 'rgba(236, 72, 153, 0.12)',
    accentText: 'text-pink-600',
    accentColor: '#EC4899',
  },
  gastroenterology: {
    primary: 'from-amber-500 to-orange-600',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    border: 'border-amber-200 hover:border-amber-300',
    glow: 'rgba(217, 119, 6, 0.12)',
    accentText: 'text-amber-600',
    accentColor: '#D97706',
  },
  paediatrics: {
    primary: 'from-cyan-500 to-blue-500',
    badgeBg: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    border: 'border-cyan-200 hover:border-cyan-300',
    glow: 'rgba(6, 182, 212, 0.12)',
    accentText: 'text-cyan-600',
    accentColor: '#06B6D4',
  },
  emergency: {
    primary: 'from-red-600 to-rose-600',
    badgeBg: 'bg-red-50 text-red-800 border-red-200',
    border: 'border-red-200 hover:border-red-300',
    glow: 'rgba(225, 29, 72, 0.14)',
    accentText: 'text-red-600',
    accentColor: '#DC2626',
  },
  oncology: {
    primary: 'from-violet-600 to-indigo-700',
    badgeBg: 'bg-violet-50 text-violet-800 border-violet-200',
    border: 'border-violet-200 hover:border-violet-300',
    glow: 'rgba(124, 58, 237, 0.12)',
    accentText: 'text-violet-600',
    accentColor: '#7C3AED',
  },
};

const DEFAULT_THEME: DeptTheme = {
  primary: 'from-teal-600 to-emerald-600',
  badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
  border: 'border-teal-200 hover:border-teal-300',
  glow: 'rgba(13, 148, 136, 0.12)',
  accentText: 'text-teal-600',
  accentColor: '#0D9488',
};

const CYCLE_DURATION_MS = 3200;

export const DoctorsPreviewSection: React.FC = () => {
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<'left' | 'right'>('right');
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [progressKey, setProgressKey] = useState(0);

  const { openAppointmentModal } = useUIStore();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const filteredDoctors = selectedDept === 'all'
    ? DOCTORS_DATA
    : DOCTORS_DATA.filter((d) => d.specialityId === selectedDept);

  const totalDoctors = filteredDoctors.length;
  const safeIndex = currentIndex % Math.max(1, totalDoctors);
  const currentDoctor = filteredDoctors[safeIndex] || DOCTORS_DATA[0];
  const prevDoctor = filteredDoctors[(safeIndex - 1 + totalDoctors) % totalDoctors] || currentDoctor;
  const nextDoctor = filteredDoctors[(safeIndex + 1) % totalDoctors] || currentDoctor;

  const currentTheme = DEPT_THEMES[currentDoctor.specialityId] || DEFAULT_THEME;
  const prevTheme = DEPT_THEMES[prevDoctor.specialityId] || DEFAULT_THEME;
  const nextTheme = DEPT_THEMES[nextDoctor.specialityId] || DEFAULT_THEME;

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayAbbr = daysOfWeek[new Date().getDay()];
  const isAvailableToday = currentDoctor.availableDays.includes(todayAbbr);

  const goToNext = useCallback(() => {
    setDirection('right');
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, totalDoctors));
    setProgressKey((k) => k + 1);
  }, [totalDoctors]);

  const goToPrev = useCallback(() => {
    setDirection('left');
    setCurrentIndex((prev) => (prev - 1 + totalDoctors) % Math.max(1, totalDoctors));
    setProgressKey((k) => k + 1);
  }, [totalDoctors]);

  const goToDoctor = (index: number) => {
    if (index === safeIndex) return;
    setDirection(index > safeIndex ? 'right' : 'left');
    setCurrentIndex(index);
    setProgressKey((k) => k + 1);
  };

  const handleSelectDept = (deptId: string) => {
    setSelectedDept(deptId);
    setCurrentIndex(0);
    setProgressKey((k) => k + 1);
  };

  useEffect(() => {
    if (!isAutoPlaying || isHovered || totalDoctors <= 1) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      goToNext();
    }, CYCLE_DURATION_MS);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isAutoPlaying, isHovered, goToNext, totalDoctors, currentIndex]);

  const slideVariants: Variants = {
    enter: (dir: 'left' | 'right') => ({
      x: dir === 'right' ? 60 : -60,
      opacity: 0,
      scaleY: 0.92,
      scaleX: 0.96,
    }),
    center: {
      x: 0,
      opacity: 1,
      scaleY: 1,
      scaleX: 1,
      transition: {
        x: { type: 'spring', stiffness: 320, damping: 32 },
        opacity: { duration: 0.28 },
        scaleY: { duration: 0.25 },
        scaleX: { duration: 0.25 },
      },
    },
    exit: (dir: 'left' | 'right') => ({
      x: dir === 'right' ? -60 : 60,
      opacity: 0,
      scaleY: 0.92,
      scaleX: 0.96,
      transition: {
        x: { type: 'spring', stiffness: 320, damping: 32 },
        opacity: { duration: 0.22 },
      },
    }),
  };

  return (
    <section
      id="doctors"
      className="py-16 sm:py-20 bg-gradient-to-b from-[#FAFBF8] via-[#F3F9F6] to-[#FAFBF8] text-slate-900 relative z-10 border-t border-teal-500/20 overflow-hidden"
    >
      <ScrollBackgroundText
        text="DISTINGUISHED MINDS • CLINICAL LEADERSHIP • LIVING FACULTY"
        direction="left"
        topOffset="top-3"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <ScrollSlideIn from="right" className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-widest text-teal-800 font-bold uppercase mb-2 px-3 py-1 bg-teal-100/90 rounded-full border border-teal-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>03 / MEDICAL FACULTY SPOTLIGHT</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 uppercase font-sans leading-tight">
                THE PEOPLE BEHIND{' '}
                <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                  THE MEDICINE.
                </span>
              </h2>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <button
                onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                title={isAutoPlaying ? 'Click to pause auto-slide' : 'Click to resume auto-slide'}
                className="flex items-center gap-2 px-3.5 py-1.5 bg-white/95 backdrop-blur-md rounded-full border border-slate-200/90 text-xs font-mono font-bold text-slate-700 hover:border-teal-400 hover:text-teal-700 shadow-xs transition-all cursor-pointer group active:scale-95"
              >
                {isAutoPlaying && !isHovered ? (
                  <span className="flex items-center gap-1.5 text-teal-700">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-600" />
                    </span>
                    <Pause className="w-3 h-3 text-teal-600" />
                    <span>3s ACTIVE</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <Play className="w-3 h-3 text-slate-600 fill-slate-600" />
                    <span>{isHovered ? 'HOVER PAUSED' : 'AUTO-PLAY'}</span>
                  </span>
                )}
              </button>

              <div className="text-xs font-mono text-slate-700 font-bold bg-white/95 px-3 py-1.5 rounded-full border border-slate-200/90 shadow-xs">
                <span className="text-teal-700 font-black">0{safeIndex + 1}</span>
                <span className="text-slate-400"> / 0{totalDoctors}</span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={goToPrev}
                  className="p-2 bg-white/95 border border-slate-200 text-slate-700 hover:bg-teal-600 hover:text-white hover:border-teal-600 rounded-full transition-all cursor-pointer shadow-xs active:scale-90"
                  aria-label="Previous consultant"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={goToNext}
                  className="p-2 bg-white/95 border border-slate-200 text-slate-700 hover:bg-teal-600 hover:text-white hover:border-teal-600 rounded-full transition-all cursor-pointer shadow-xs active:scale-90"
                  aria-label="Next consultant"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold mr-1 flex-shrink-0">
              DEPARTMENTS:
            </span>
            {DEPARTMENTS.map((dept) => {
              const isSelected = selectedDept === dept.id;
              return (
                <button
                  key={dept.id}
                  onClick={() => handleSelectDept(dept.id)}
                  className={`px-3.5 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-1.5 flex-shrink-0 border ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm scale-105'
                      : 'bg-white/80 hover:bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: dept.iconColor }}
                  />
                  <span>{dept.label}</span>
                </button>
              );
            })}
          </div>
        </ScrollSlideIn>

        <div className="w-full bg-slate-200/70 h-1 rounded-full overflow-hidden mb-5">
          <motion.div
            key={progressKey}
            initial={{ width: '0%' }}
            animate={{ width: isAutoPlaying && !isHovered ? '100%' : '0%' }}
            transition={{
              duration: CYCLE_DURATION_MS / 1000,
              ease: 'linear',
            }}
            className={`h-full bg-gradient-to-r ${currentTheme.primary} rounded-full`}
          />
        </div>

        {/* ==================================================================== */}
        {/* SLIDING BOARDS STAGE WITH NEAT PROPORTIONS & HEIGHT MINIMIZATION */}
        {/* ==================================================================== */}
        <div
          className="relative flex items-center justify-center my-2 select-none"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* PREVIOUS BOARD PEEK (MINIMIZED HEIGHT) */}
          <div
            onClick={goToPrev}
            title={`View ${prevDoctor.name}`}
            className="hidden xl:flex absolute -left-10 z-0 w-[240px] h-[210px] rounded-2xl bg-white/75 border border-slate-200/90 shadow-sm backdrop-blur-md p-4 cursor-pointer hover:opacity-85 transition-all duration-300 overflow-hidden items-center gap-3 opacity-35 hover:scale-[0.96] scale-[0.88] origin-right"
            style={{ boxShadow: `0 8px 20px -6px ${prevTheme.glow}` }}
          >
            <div className={`absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b ${prevTheme.primary}`} />
            <img
              src={prevDoctor.image}
              alt={prevDoctor.name}
              className="w-16 h-20 object-cover object-top rounded-xl border border-slate-200 flex-shrink-0"
            />
            <div className="overflow-hidden space-y-1">
              <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase border ${prevTheme.badgeBg}`}>
                {prevDoctor.speciality.split('&')[0]}
              </span>
              <h4 className="text-xs font-bold text-slate-800 line-clamp-1 font-sans">{prevDoctor.name}</h4>
              <p className="text-[10px] text-slate-500 font-mono">{prevDoctor.experience}+ Yrs Exp</p>
              <span className="text-[10px] text-teal-600 font-bold flex items-center gap-0.5">
                <ArrowLeft className="w-3 h-3" />
                <span>Prev</span>
              </span>
            </div>
          </div>

          {/* ACTIVE SPOTLIGHT BOARD (COMPACT, NEAT & SMOOTH HEIGHT MINIMIZATION) */}
          <div className="w-full max-w-4xl relative z-10 overflow-hidden">
            <AnimatePresence mode="popLayout" custom={direction} initial={false}>
              <motion.div
                key={currentDoctor.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className={`w-full bg-white/95 text-slate-900 rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7 shadow-lg border ${currentTheme.border} relative overflow-hidden group`}
                style={{
                  boxShadow: `0 16px 36px -12px ${currentTheme.glow}, 0 2px 10px -2px rgba(0,0,0,0.04)`,
                }}
              >
                {/* Top Accent Gradient Bar */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${currentTheme.primary}`} />

                {/* Grid Layout: Compact Portrait Left + Structured Clinical Dossier Right */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-center">
                  
                  {/* LEFT: Portrait & Active Clinic Badge */}
                  <div className="md:col-span-4 lg:col-span-4 flex flex-row md:flex-col items-center md:items-stretch gap-4">
                    <div className="relative w-28 h-32 sm:w-36 sm:h-38 md:w-full md:h-44 rounded-xl sm:rounded-2xl overflow-hidden shadow-sm border border-slate-200/90 flex-shrink-0 group">
                      <img
                        src={currentDoctor.image}
                        alt={currentDoctor.name}
                        className="w-full h-full object-cover object-top group-hover:scale-104 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-75" />

                      {/* Department pill on portrait */}
                      <div className="absolute top-2 left-2 bg-black/65 backdrop-blur-md text-white px-2 py-0.5 text-[9px] font-mono font-bold uppercase rounded border border-white/20">
                        {currentDoctor.speciality.split('&')[0]}
                      </div>

                      {/* Rating pill */}
                      <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-mono text-amber-300 font-bold">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{currentDoctor.rating}</span>
                      </div>

                      {/* Live Animated ECG Rhythm */}
                      <div className="absolute bottom-2 right-2">
                        <svg className="w-10 h-3.5 text-emerald-400 animate-pulse" viewBox="0 0 50 16" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M0 8h12l3-6 4 12 4-8 3 4 4-2h20" />
                        </svg>
                      </div>
                    </div>

                    {/* Status & Experience Badges */}
                    <div className="flex flex-col gap-1.5 flex-grow text-[11px] font-mono">
                      {isAvailableToday ? (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/90 rounded-lg font-bold">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                          <span>Clinic Active Today</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 text-slate-600 border border-slate-200 rounded-lg">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>Next: {currentDoctor.availableDays[0]}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                        <span>Leadership</span>
                        <strong className="text-slate-900 font-bold">{currentDoctor.experience}+ YRS</strong>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT: Detailed Editorial Overview */}
                  <div className="md:col-span-8 lg:col-span-8 space-y-2.5 sm:space-y-3 flex flex-col justify-between">
                    
                    {/* Header Row */}
                    <div>
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                        <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border ${currentTheme.badgeBg}`}>
                          {currentDoctor.title.split('&')[0]}
                        </span>

                        {currentDoctor.isChiefConsultant && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-[10px] font-mono font-bold">
                            <Award className="w-3 h-3 text-amber-600" />
                            <span>CHIEF FACULTY</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight font-sans">
                        {currentDoctor.name}
                      </h3>

                      <p className="text-xs text-teal-700 font-mono font-bold">
                        {currentDoctor.speciality}
                      </p>
                    </div>

                    {/* Care Philosophy Quote */}
                    <blockquote className="text-xs sm:text-[13px] text-slate-700 italic border-l-2 border-teal-500 pl-3 bg-teal-50/40 py-1.5 rounded-r-lg font-body-editorial line-clamp-2">
                      "{currentDoctor.quote}"
                    </blockquote>

                    {/* Key Procedure Tags */}
                    {currentDoctor.keyTreatments && currentDoctor.keyTreatments.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">Focus:</span>
                        {currentDoctor.keyTreatments.slice(0, 3).map((treatment, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-mono bg-slate-50 px-2 py-0.5 rounded border border-slate-200 text-slate-700"
                          >
                            {treatment}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Consultation Schedule & Action Button */}
                    <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-[11px] font-mono text-slate-500">
                        <span>Clinic Days: </span>
                        <span className="font-bold text-slate-800">
                          {currentDoctor.availableDays.map((day, i) => (
                            <span
                              key={day}
                              className={day === todayAbbr ? 'text-emerald-700 underline font-black' : ''}
                            >
                              {day}{i < currentDoctor.availableDays.length - 1 ? ' • ' : ''}
                            </span>
                          ))}
                        </span>
                      </div>

                      <button
                        onClick={() => openAppointmentModal({ doctorId: currentDoctor.id, specialityId: currentDoctor.specialityId })}
                        className={`px-4 py-2 bg-gradient-to-r ${currentTheme.primary} text-white text-xs font-mono font-bold uppercase tracking-wider hover:opacity-95 hover:scale-102 active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-1.5 rounded-xl shadow-sm`}
                      >
                        <Calendar className="w-3.5 h-3.5 text-white" />
                        <span>Request Visit</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                </div>

              </motion.div>
            </AnimatePresence>
          </div>

          {/* NEXT BOARD PEEK (MINIMIZED HEIGHT) */}
          <div
            onClick={goToNext}
            title={`View ${nextDoctor.name}`}
            className="hidden xl:flex absolute -right-10 z-0 w-[240px] h-[210px] rounded-2xl bg-white/75 border border-slate-200/90 shadow-sm backdrop-blur-md p-4 cursor-pointer hover:opacity-85 transition-all duration-300 overflow-hidden items-center gap-3 opacity-35 hover:scale-[0.96] scale-[0.88] origin-left"
            style={{ boxShadow: `0 8px 20px -6px ${nextTheme.glow}` }}
          >
            <div className={`absolute top-0 right-0 bottom-0 w-1.5 bg-gradient-to-b ${nextTheme.primary}`} />
            <div className="overflow-hidden space-y-1 text-right flex-grow">
              <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase border ${nextTheme.badgeBg}`}>
                {nextDoctor.speciality.split('&')[0]}
              </span>
              <h4 className="text-xs font-bold text-slate-800 line-clamp-1 font-sans">{nextDoctor.name}</h4>
              <p className="text-[10px] text-slate-500 font-mono">{nextDoctor.experience}+ Yrs Exp</p>
              <span className="text-[10px] text-teal-600 font-bold flex items-center justify-end gap-0.5">
                <span>Next</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
            <img
              src={nextDoctor.image}
              alt={nextDoctor.name}
              className="w-16 h-20 object-cover object-top rounded-xl border border-slate-200 flex-shrink-0"
            />
          </div>
        </div>

        {/* ==================================================================== */}
        {/* DEPARTMENT-ORGANIZED DOCTOR DOCK */}
        {/* ==================================================================== */}
        <div className="mt-5 pt-3">
          <div className="flex items-center justify-center gap-2 sm:gap-2.5 flex-wrap">
            {filteredDoctors.map((doc, idx) => {
              const isActive = idx === safeIndex;
              const theme = DEPT_THEMES[doc.specialityId] || DEFAULT_THEME;

              return (
                <button
                  key={doc.id}
                  onClick={() => goToDoctor(idx)}
                  className={`group relative flex items-center gap-2 p-1 sm:px-3.5 sm:py-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? `bg-white shadow-md border-2 ${theme.border} scale-105`
                      : 'bg-white/75 hover:bg-white border border-slate-200/80 opacity-75 hover:opacity-100'
                  }`}
                  title={`${doc.name} (${doc.speciality})`}
                >
                  <div className="relative w-7 h-7 rounded-full overflow-hidden flex-shrink-0 border border-slate-200">
                    <img
                      src={doc.image}
                      alt={doc.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  <div className="hidden sm:flex flex-col text-left">
                    <span className={`text-[11px] font-bold leading-none ${isActive ? 'text-slate-900' : 'text-slate-700'}`}>
                      {doc.name.replace('Dr. ', '')}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400">
                      {doc.speciality.split('&')[0]}
                    </span>
                  </div>

                  {isActive && (
                    <span className="hidden md:inline-block w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};

export default DoctorsPreviewSection;
