import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { appointmentSchema, type AppointmentFormValues } from '../schemas/appointmentSchema';
import { DEPARTMENTS_DATA } from '../../departments/data/departments';
import { DOCTORS_DATA } from '../../doctors/data/doctors';
import { useUIStore } from '../../../stores/uiStore';
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Building2,
  Stethoscope,
  Sparkles,
  QrCode,
  Printer,
  ShieldCheck,
  MapPin,
  FileText,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MORNING_SLOTS = ['09:00 AM', '10:00 AM', '11:00 AM', '11:45 AM'];
const EVENING_SLOTS = ['02:00 PM', '03:15 PM', '04:30 PM', '05:30 PM', '06:30 PM'];

interface AppointmentWizardProps {
  isModal?: boolean;
  onCloseModal?: () => void;
}

export const AppointmentWizard: React.FC<AppointmentWizardProps> = ({ isModal = false, onCloseModal }) => {
  const { appointmentPrefill } = useUIStore();
  const [currentScreen, setCurrentScreen] = useState<1 | 2>(1);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [tokenRef, setTokenRef] = useState<string>('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    mode: 'onChange',
    defaultValues: {
      specialityId: appointmentPrefill?.specialityId || 'cardiology',
      doctorId: appointmentPrefill?.doctorId || 'dr-arjun-mehra',
      appointmentDate: new Date().toISOString().split('T')[0],
      timeSlot: '10:00 AM',
      patientName: '',
      patientEmail: '',
      patientPhone: '',
      patientAge: 32,
      gender: 'male',
      reasonForVisit: 'General clinical evaluation and specialist consultation',
      isFirstVisit: true,
    },
  });

  const selectedSpecialityId = watch('specialityId');
  const selectedDoctorId = watch('doctorId');
  const selectedDate = watch('appointmentDate');
  const selectedTimeSlot = watch('timeSlot');
  const selectedGender = watch('gender');
  const patientName = watch('patientName');
  const patientEmail = watch('patientEmail');
  const patientPhone = watch('patientPhone');

  const filteredDoctors = DOCTORS_DATA.filter((d) => d.specialityId === selectedSpecialityId);

  useEffect(() => {
    if (filteredDoctors.length > 0) {
      const isDocInDept = filteredDoctors.some((d) => d.id === selectedDoctorId);
      if (!isDocInDept) {
        setValue('doctorId', filteredDoctors[0].id);
      }
    }
  }, [selectedSpecialityId, filteredDoctors, selectedDoctorId, setValue]);

  useEffect(() => {
    if (appointmentPrefill?.specialityId) {
      setValue('specialityId', appointmentPrefill.specialityId);
    }
    if (appointmentPrefill?.doctorId) {
      setValue('doctorId', appointmentPrefill.doctorId);
    }
  }, [appointmentPrefill, setValue]);

  const handleGoToScreen2 = async () => {
    const isValidScreen1 = await trigger([
      'specialityId',
      'patientName',
      'patientEmail',
      'patientPhone',
      'patientAge',
      'gender',
      'reasonForVisit',
    ]);
    if (isValidScreen1) {
      setCurrentScreen(2);
    }
  };

  const onSubmit = () => {
    const randomToken = `AN-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setTokenRef(randomToken);
    setIsSubmitted(true);
  };

  const selectedDocObj = DOCTORS_DATA.find((d) => d.id === selectedDoctorId) || filteredDoctors[0] || DOCTORS_DATA[0];
  const selectedSpecObj = DEPARTMENTS_DATA.find((d) => d.id === selectedSpecialityId) || DEPARTMENTS_DATA[0];

  return (
    <div className={isModal ? "w-full h-full flex flex-col" : "w-full"}>
      {isSubmitted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`bg-white text-slate-900 ${
            isModal
              ? 'p-5 sm:p-7 max-h-[88vh] overflow-y-auto space-y-5 rounded-2xl sm:rounded-3xl'
              : 'p-6 sm:p-10 rounded-3xl border border-teal-500/30 shadow-2xl space-y-6'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 sm:pb-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-700/20 shrink-0">
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-teal-800 font-bold px-2 py-0.5 bg-teal-50 rounded border border-teal-200">
                  APPOINTMENT CONFIRMED
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 uppercase font-sans mt-0.5">
                  Digital Consultation Pass
                </h3>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              <div className="text-left sm:text-right bg-slate-50 p-2 sm:p-2.5 rounded-xl border border-slate-200/80">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Token Reference</span>
                <span className="text-sm sm:text-base font-mono font-black text-teal-800">{tokenRef}</span>
              </div>
              {isModal && onCloseModal && (
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setCurrentScreen(1);
                    onCloseModal();
                  }}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
                Attending Specialist
              </span>
              <div className="flex items-center gap-3">
                <img
                  src={selectedDocObj?.image}
                  alt={selectedDocObj?.name}
                  className="w-14 h-14 rounded-xl object-cover object-top border border-slate-200 shrink-0"
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-900 font-sans">{selectedDocObj?.name}</h4>
                  <p className="text-xs text-teal-700 font-medium">{selectedSpecObj?.name}</p>
                  <p className="text-[11px] text-slate-500 font-mono">{selectedDocObj?.title}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-teal-600" />
                  <span>{selectedDate}</span>
                </span>
                <span className="font-bold text-teal-800 bg-teal-100/70 px-2 py-0.5 rounded border border-teal-200">
                  {selectedTimeSlot}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
                Patient & Venue
              </span>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-mono">Patient:</span>
                  <span className="font-bold text-slate-900">{patientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-mono">Contact:</span>
                  <span className="text-slate-700 font-mono">{patientPhone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-mono">Email:</span>
                  <span className="text-slate-700 font-mono truncate max-w-[180px]">{patientEmail}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-xs text-teal-800 font-mono">
                <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                <span>Outpatient Pavilion • Floor 2 • Suite 204</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs">
              <div className="p-2 bg-white rounded-xl border border-teal-200 shadow-2xs shrink-0">
                <QrCode className="w-8 h-8 text-teal-700" />
              </div>
              <div>
                <p className="font-bold text-slate-900">SMS & Email Confirmation Dispatched</p>
                <p className="text-[11px] text-slate-500 font-mono">Show this digital QR pass at reception for priority check-in.</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg border border-slate-200 text-xs font-mono font-bold text-slate-700 hover:border-teal-400 shadow-2xs cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Print Pass</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  setCurrentScreen(1);
                  if (onCloseModal) onCloseModal();
                }}
                className="px-4 py-1.5 bg-teal-700 text-white rounded-lg text-xs font-mono font-bold uppercase hover:bg-teal-800 transition-all cursor-pointer shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        </motion.div>
      ) : (
        <div
          className={
            isModal
              ? "flex flex-col h-full max-h-[92vh] overflow-hidden bg-white text-slate-900"
              : "bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-teal-500/20 shadow-xl text-slate-900 relative"
          }
        >
          {/* Header */}
          <div
            className={
              isModal
                ? "px-5 pt-5 pb-3 sm:px-8 sm:pt-6 sm:pb-4 border-b border-slate-100 shrink-0 bg-white"
                : "mb-8 pb-6 border-b border-slate-100"
            }
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono font-bold uppercase text-teal-800 tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  <span>STEP 0{currentScreen} OF 02</span>
                </div>
                <h3 className="text-lg sm:text-2xl font-black text-slate-900 uppercase font-sans mt-0.5">
                  {currentScreen === 1 ? 'Patient Details & Department' : 'Select Doctor & Time Slot'}
                </h3>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/60">
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                  <span>Encrypted 256-Bit SSL</span>
                </div>
                {isModal && onCloseModal && (
                  <button
                    type="button"
                    onClick={onCloseModal}
                    className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer border border-transparent hover:border-slate-200"
                    aria-label="Close modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className={`h-1.5 sm:h-2 rounded-full transition-all duration-400 ${currentScreen >= 1 ? 'bg-teal-600' : 'bg-slate-200'}`} />
                <span className={`text-[10px] font-mono font-bold uppercase ${currentScreen === 1 ? 'text-teal-800' : 'text-slate-400'}`}>
                  1. Patient & Department
                </span>
              </div>
              <div className="space-y-1">
                <div className={`h-1.5 sm:h-2 rounded-full transition-all duration-400 ${currentScreen >= 2 ? 'bg-teal-600' : 'bg-slate-200'}`} />
                <span className={`text-[10px] font-mono font-bold uppercase ${currentScreen === 2 ? 'text-teal-800' : 'text-slate-400'}`}>
                  2. Doctor & Schedule
                </span>
              </div>
            </div>
          </div>

          {/* Scrollable Form Body */}
          <div className={isModal ? "overflow-y-auto px-5 py-4 sm:px-8 sm:py-5 flex-1" : ""}>
            <form onSubmit={handleSubmit(onSubmit)} className={isModal ? "space-y-3.5 sm:space-y-4" : "space-y-6"}>
              <AnimatePresence mode="wait">
                {currentScreen === 1 && (
                  <motion.div
                    key="screen-1"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.25 }}
                    className={isModal ? "space-y-3.5 sm:space-y-4" : "space-y-5"}
                  >
                    <div className="space-y-1.5 sm:space-y-2">
                      <label className="flex items-center justify-between text-xs font-mono font-bold text-slate-800 uppercase">
                        <span className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-teal-600" />
                          <span>Clinical Department *</span>
                        </span>
                        <span className="text-[10px] font-normal text-slate-500 lowercase">Choose specialty</span>
                      </label>

                      <div className="relative">
                        <select
                          {...register('specialityId')}
                          className="w-full p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 cursor-pointer font-medium"
                        >
                          {DEPARTMENTS_DATA.map((dept) => (
                            <option key={dept.id} value={dept.id}>
                              {dept.name} — {dept.tagline}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 scrollbar-none">
                        {DEPARTMENTS_DATA.slice(0, 6).map((dept) => {
                          const isSelected = selectedSpecialityId === dept.id;
                          return (
                            <button
                              type="button"
                              key={dept.id}
                              onClick={() => setValue('specialityId', dept.id)}
                              className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer flex-shrink-0 border ${
                                isSelected
                                  ? 'bg-teal-700 text-white border-teal-700 shadow-2xs'
                                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              {dept.name.split(' ')[0]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                          <User className="w-3.5 h-3.5 text-teal-600" />
                          <span>Full Patient Name *</span>
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Rahul Sharma"
                          {...register('patientName')}
                          className={`w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${
                            errors.patientName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-500'
                          }`}
                        />
                        {errors.patientName && (
                          <p className="text-[11px] font-mono text-rose-600">{errors.patientName.message}</p>
                        )}
                      </div>

                      <div className="space-y-1 sm:space-y-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                          <Mail className="w-3.5 h-3.5 text-teal-600" />
                          <span>Email Address *</span>
                        </label>
                        <input
                          type="email"
                          placeholder="rahul@example.com"
                          {...register('patientEmail')}
                          className={`w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${
                            errors.patientEmail ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-500'
                          }`}
                        />
                        {errors.patientEmail && (
                          <p className="text-[11px] font-mono text-rose-600">{errors.patientEmail.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
                      <div className="sm:col-span-6 space-y-1 sm:space-y-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                          <Phone className="w-3.5 h-3.5 text-teal-600" />
                          <span>Phone Number *</span>
                        </label>
                        <input
                          type="tel"
                          placeholder="+91 98765 43210"
                          {...register('patientPhone')}
                          className={`w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${
                            errors.patientPhone ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-500'
                          }`}
                        />
                        {errors.patientPhone && (
                          <p className="text-[11px] font-mono text-rose-600">{errors.patientPhone.message}</p>
                        )}
                      </div>

                      <div className="sm:col-span-3 space-y-1 sm:space-y-1.5">
                        <label className="block text-xs font-mono font-bold text-slate-800 uppercase">
                          Age *
                        </label>
                        <input
                          type="number"
                          placeholder="32"
                          {...register('patientAge')}
                          className={`w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${
                            errors.patientAge ? 'border-rose-400' : 'border-slate-200 focus:border-teal-500'
                          }`}
                        />
                      </div>

                      <div className="sm:col-span-3 space-y-1 sm:space-y-1.5">
                        <label className="block text-xs font-mono font-bold text-slate-800 uppercase">
                          Gender *
                        </label>
                        <div className="grid grid-cols-3 gap-1">
                          {(['male', 'female', 'other'] as const).map((g) => (
                            <button
                              type="button"
                              key={g}
                              onClick={() => setValue('gender', g)}
                              className={`p-2 sm:p-2.5 rounded-lg text-xs font-mono font-bold uppercase transition-all cursor-pointer border text-center ${
                                selectedGender === g
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {g === 'other' ? 'Oth' : g === 'male' ? 'M' : 'F'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1 sm:space-y-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                        <FileText className="w-3.5 h-3.5 text-teal-600" />
                        <span>Reason for Consultation *</span>
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Describe your symptoms or reason for visit..."
                        {...register('reasonForVisit')}
                        className={`w-full p-2.5 sm:p-3 bg-slate-50 border rounded-xl text-slate-900 text-sm font-sans resize-none focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${
                          errors.reasonForVisit ? 'border-rose-400' : 'border-slate-200 focus:border-teal-500'
                        }`}
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleGoToScreen2}
                        className="w-full py-3.5 sm:py-4 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs sm:text-sm font-mono font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-teal-900/10 active:scale-98"
                      >
                        <span>Continue To Select Doctor & Time Slot</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {currentScreen === 2 && (
                  <motion.div
                    key="screen-2"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.25 }}
                    className={isModal ? "space-y-4" : "space-y-6"}
                  >
                    <div className="space-y-1.5 sm:space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                          <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                          <span>Select Consultant Doctor in {selectedSpecObj?.name} *</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setCurrentScreen(1)}
                          className="text-[11px] font-mono text-teal-700 hover:underline font-bold"
                        >
                          Change Department
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 max-h-36 sm:max-h-48 overflow-y-auto pr-1">
                        {filteredDoctors.length === 0 ? (
                          <div className="col-span-2 text-center py-6 text-slate-500 text-xs font-mono bg-slate-50 rounded-xl">
                            No specific consultant found. All clinical duty specialists are on standby.
                          </div>
                        ) : (
                          filteredDoctors.map((doc) => {
                            const isSelected = selectedDoctorId === doc.id;
                            return (
                              <button
                                type="button"
                                key={doc.id}
                                onClick={() => setValue('doctorId', doc.id)}
                                className={`p-2.5 sm:p-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex items-center gap-3 ${
                                  isSelected
                                    ? 'bg-teal-50/80 border-teal-600 shadow-sm ring-2 ring-teal-500/20'
                                    : 'bg-slate-50 hover:bg-white border-slate-200'
                                }`}
                              >
                                <img
                                  src={doc.image}
                                  alt={doc.name}
                                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover object-top border border-slate-200 shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-900 font-sans truncate">{doc.name}</span>
                                    {isSelected && <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />}
                                  </div>
                                  <p className="text-[10px] text-teal-800 font-mono truncate">{doc.title}</p>
                                  <p className="text-[10px] text-slate-400 font-mono">{doc.experience}+ Yrs Exp</p>
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 pt-2 border-t border-slate-100">
                      <div className="sm:col-span-5 space-y-1.5 sm:space-y-2">
                        <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                          <Calendar className="w-3.5 h-3.5 text-teal-600" />
                          <span>Consultation Date *</span>
                        </label>
                        <input
                          type="date"
                          min={new Date().toISOString().split('T')[0]}
                          {...register('appointmentDate')}
                          className="w-full p-2.5 sm:p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono text-sm focus:outline-none focus:border-teal-500 font-bold"
                        />

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setValue('appointmentDate', new Date().toISOString().split('T')[0])}
                            className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-mono font-bold text-slate-700 cursor-pointer"
                          >
                            Today
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const d = new Date();
                              d.setDate(d.getDate() + 1);
                              setValue('appointmentDate', d.toISOString().split('T')[0]);
                            }}
                            className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-mono font-bold text-slate-700 cursor-pointer"
                          >
                            Tomorrow
                          </button>
                        </div>
                      </div>

                      <div className="sm:col-span-7 space-y-1.5 sm:space-y-2">
                        <label className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800 uppercase">
                          <Clock className="w-3.5 h-3.5 text-teal-600" />
                          <span>Select Available Time Slot *</span>
                        </label>

                        <div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                            Morning Sessions
                          </span>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                            {MORNING_SLOTS.map((slot) => {
                              const isSelected = selectedTimeSlot === slot;
                              return (
                                <button
                                  type="button"
                                  key={slot}
                                  onClick={() => setValue('timeSlot', slot)}
                                  className={`py-1.5 sm:py-2 px-1 rounded-lg text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer border text-center ${
                                    isSelected
                                      ? 'bg-teal-700 text-white border-teal-700 shadow-2xs'
                                      : 'bg-slate-50 hover:bg-white text-slate-700 border-slate-200'
                                  }`}
                                >
                                  {slot}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                            Afternoon / Evening Sessions
                          </span>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                            {EVENING_SLOTS.map((slot) => {
                              const isSelected = selectedTimeSlot === slot;
                              return (
                                <button
                                  type="button"
                                  key={slot}
                                  onClick={() => setValue('timeSlot', slot)}
                                  className={`py-1.5 sm:py-2 px-1 rounded-lg text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer border text-center ${
                                    isSelected
                                      ? 'bg-teal-700 text-white border-teal-700 shadow-2xs'
                                      : 'bg-slate-50 hover:bg-white text-slate-700 border-slate-200'
                                  }`}
                                >
                                  {slot}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-teal-50/60 border border-teal-200/80 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 block uppercase">Booking For</span>
                        <span className="font-bold text-slate-900">{patientName || 'Patient'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 block uppercase">Specialist</span>
                        <span className="font-bold text-teal-800">{selectedDocObj?.name}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 block uppercase">Scheduled At</span>
                        <span className="font-bold font-mono text-slate-900">{selectedDate} @ {selectedTimeSlot}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setCurrentScreen(1)}
                        className="py-3 sm:py-3.5 px-4 sm:px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        className="flex-1 py-3 sm:py-3.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs sm:text-sm font-mono font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-teal-900/10 active:scale-98"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm & Reserve Appointment</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

