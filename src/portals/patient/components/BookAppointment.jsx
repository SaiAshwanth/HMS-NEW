import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import { Clock, CheckCircle2, ArrowRight, ArrowLeft, Video, MapPin, Star, ShieldCheck, FileText, Home } from 'lucide-react';

const ff = "'Plus Jakarta Sans', system-ui, sans-serif";
const PRIMARY = '#0D9488';
const PRIMARY_DARK = '#0F766E';

const BookAppointment = () => {
  const { doctors, addAppointment, selectedDoctorForBooking, setActiveTab } = usePatient();

  const [step, setStep] = useState(() => selectedDoctorForBooking ? 2 : 1);
  const [selectedDoctor, setSelectedDoctor] = useState(() => selectedDoctorForBooking || doctors[0] || null);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState(() => (selectedDoctorForBooking?.timeSlots?.[0]) || (doctors[0]?.timeSlots?.[0]) || '');
  const [appointmentMode, setAppointmentMode] = useState('In-Person');
  const [reason, setReason] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    if (selectedDoctorForBooking) {
      setSelectedDoctor(selectedDoctorForBooking);
      if (selectedDoctorForBooking.timeSlots?.length > 0) {
        setSelectedSlot(selectedDoctorForBooking.timeSlots[0]);
      }
      setStep(2);
    }
  }, [selectedDoctorForBooking]);

  const specialties = ['All', 'Cardiology', 'Neurology', 'Orthopedics', 'Dermatology', 'General Medicine'];
  const filteredDoctors = selectedSpecialty === 'All' ? doctors : doctors.filter(d => d.specialty === selectedSpecialty);

  const handleNextToSlots = (doc) => {
    setSelectedDoctor(doc);
    if (doc.timeSlots?.length > 0) setSelectedSlot(doc.timeSlots[0]);
    setStep(2);
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    if (!reason.trim()) return;
    const newAppt = addAppointment({
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      doctorSpecialty: selectedDoctor.specialty,
      doctorAvatar: selectedDoctor.avatar,
      date: selectedDate,
      time: selectedSlot,
      mode: appointmentMode,
      location: appointmentMode === 'In-Person' ? selectedDoctor.location : 'Telehealth Virtual Suite',
      reason,
      fee: selectedDoctor.fee
    });
    setCreatedBooking(newAppt);
    setStep(4);
  };

  const steps = [
    { num: 1, label: 'Select Doctor' },
    { num: 2, label: 'Date & Slot' },
    { num: 3, label: 'Visit Reason' },
    { num: 4, label: 'Confirmed' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6" style={{ fontFamily: ff }}>

      {/* Top Action Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-300 hover:bg-teal-50/50 text-xs font-bold font-mono uppercase tracking-wider transition-all shadow-2xs cursor-pointer"
        >
          <Home className="w-3.5 h-3.5 text-teal-600" />
          <span>Back to Home</span>
        </button>
      </div>

      {/* Step Indicator */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex justify-between items-center relative">
          <div className="absolute top-4 left-0 right-0 h-[1px] bg-slate-200 z-0" />
          <div
            className="absolute top-4 left-0 h-[1px] transition-all duration-300 z-0"
            style={{ width: `${((step - 1) / 3) * 100}%`, background: PRIMARY }}
          />
          {steps.map((s) => (
            <div key={s.num} className="relative z-10 flex flex-col items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs transition-all border-2"
                style={
                  step >= s.num
                    ? { background: PRIMARY, color: 'white', borderColor: PRIMARY }
                    : { background: 'white', color: '#94a3b8', borderColor: '#e2e8f0' }
                }
              >
                {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
              </div>
              <span className="hidden sm:block text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-slate-500">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Select Doctor */}
      {step === 1 && (
        <div className="bg-white p-4 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[9px] font-mono tracking-[0.2em] font-bold uppercase" style={{ color: PRIMARY }}>
                LUNAR HOSPITALS — STEP 1
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
              SELECT DEPARTMENT &<br />SPECIALIST
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">Filter by specialty to choose an available physician.</p>
          </div>

          {/* Specialty Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" style={{ WebkitOverflowScrolling: 'touch' }}>
            {specialties.map((sp) => (
              <button
                key={sp}
                onClick={() => setSelectedSpecialty(sp)}
                className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10.5px] sm:text-[11px] font-mono font-bold whitespace-nowrap uppercase tracking-wide transition-all cursor-pointer border shrink-0"
                style={
                  selectedSpecialty === sp
                    ? { background: PRIMARY, color: 'white', borderColor: PRIMARY }
                    : { background: 'white', color: '#475569', borderColor: '#e2e8f0' }
                }
                onMouseEnter={e => { if (selectedSpecialty !== sp) { e.currentTarget.style.borderColor = PRIMARY; e.currentTarget.style.color = PRIMARY; } }}
                onMouseLeave={e => { if (selectedSpecialty !== sp) { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#475569'; } }}
              >
                {sp}
              </button>
            ))}
          </div>

          {/* Doctor Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                className="p-4 sm:p-5 rounded-xl border border-slate-200/70 bg-slate-50/40 hover:border-slate-300 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="flex gap-3 sm:gap-4 items-start">
                  <img src={doc.avatar} alt={doc.name} className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-slate-200 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">{doc.name}</h3>
                    <p className="text-xs font-bold" style={{ color: PRIMARY }}>{doc.specialty}</p>
                    <p className="text-[11px] text-slate-500">{doc.title}</p>
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1.5 text-[10.5px] sm:text-[11px] text-amber-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>{doc.rating}</span>
                      <span className="text-slate-400 font-normal">({doc.reviews} reviews) • {doc.experience}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <span className="text-[9.5px] text-slate-400 block font-mono font-bold uppercase tracking-wide">Consultation Fee</span>
                    <span className="text-sm font-black text-slate-900">{doc.fee}</span>
                  </div>
                  <button
                    onClick={() => handleNextToSlots(doc)}
                    className="text-white font-mono font-bold px-4 py-2 rounded-full text-[10.5px] uppercase tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer group active:scale-[0.98]"
                    style={{ background: PRIMARY }}
                    onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
                    onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
                  >
                    SELECT DOCTOR <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Date & Slot */}
      {step === 2 && selectedDoctor && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setStep(1)}
              className="text-[10.5px] font-mono font-bold uppercase tracking-wide flex items-center gap-1 cursor-pointer"
              style={{ color: PRIMARY }}
            >
              <ArrowLeft className="w-4 h-4" /> CHANGE DOCTOR
            </button>
            <span
              className="text-[10px] font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wide"
              style={{ color: PRIMARY, background: `${PRIMARY}12` }}
            >
              {selectedDoctor.name}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[9px] font-mono tracking-[0.2em] font-bold uppercase" style={{ color: PRIMARY }}>
                LUNAR HOSPITALS — STEP 2
              </span>
            </div>
            <h2 className="text-2xl font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
              SELECT DATE & TIME
            </h2>
            <p className="text-sm text-slate-500 mt-1">Choose an available time slot for your consultation.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-2">
                Consultation Date
              </label>
              <input
                type="date"
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-bold focus:outline-none focus:ring-2 transition-all"
                style={{ '--tw-ring-color': PRIMARY }}
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-2">
                Available Time Slots
              </label>
              <div className="grid grid-cols-2 gap-2">
                {selectedDoctor.timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className="py-2.5 px-3 rounded-xl text-[10.5px] font-mono font-bold border transition-all cursor-pointer flex items-center justify-center gap-2"
                    style={
                      selectedSlot === slot
                        ? { background: PRIMARY, color: 'white', borderColor: PRIMARY }
                        : { background: 'white', color: '#475569', borderColor: '#e2e8f0' }
                    }
                  >
                    <Clock className="w-3.5 h-3.5" /> {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => { if (selectedSlot) setStep(3); }}
              disabled={!selectedSlot}
              className="w-full sm:w-auto text-white font-mono font-bold py-3 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer group active:scale-[0.98]"
              style={{ background: PRIMARY }}
              onMouseEnter={e => { if (selectedSlot) e.currentTarget.style.background = PRIMARY_DARK; }}
              onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
            >
              CONTINUE TO DETAILS <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Visit Reason */}
      {step === 3 && selectedDoctor && (
        <form onSubmit={handleConfirmBooking} className="bg-white p-4 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="text-[10.5px] font-mono font-bold uppercase tracking-wide flex items-center gap-1 cursor-pointer"
              style={{ color: PRIMARY }}
            >
              <ArrowLeft className="w-4 h-4" /> BACK TO SLOTS
            </button>
            <span className="text-[10px] font-mono font-bold text-slate-400">
              {selectedDate} at {selectedSlot}
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[9px] font-mono tracking-[0.2em] font-bold uppercase" style={{ color: PRIMARY }}>
                LUNAR HOSPITALS — STEP 3
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
              CONSULTATION MODE<br />& SYMPTOMS
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">Provide details regarding your symptoms or reason for visiting.</p>
          </div>

          <div>
            <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-3">
              Select Consultation Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { mode: 'In-Person', icon: MapPin, subtitle: selectedDoctor.location },
                { mode: 'Video Call', icon: Video, subtitle: 'Virtual Room Telehealth' },
              ].map(({ mode, icon: Icon, subtitle }) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAppointmentMode(mode)}
                  className="p-3.5 sm:p-4 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer"
                  style={
                    appointmentMode === mode
                      ? { borderColor: PRIMARY, background: `${PRIMARY}08`, color: PRIMARY }
                      : { borderColor: '#e2e8f0', color: '#64748b' }
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" style={{ color: PRIMARY }} />
                  <div>
                    <span className="block text-[11px] font-mono font-extrabold uppercase tracking-wide">{mode}</span>
                    <span className="text-[10px] text-slate-500">{subtitle}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-2">
              Reason for Visit / Symptoms *
            </label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Experiencing chest heaviness during light workouts, request ECG review."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 transition-all resize-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto text-white font-mono font-bold py-3.5 px-8 rounded-full text-[10.5px] uppercase tracking-[0.12em] flex items-center justify-center gap-2 shadow-md cursor-pointer group active:scale-[0.98]"
              style={{ background: PRIMARY }}
              onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
              onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
            >
              CONFIRM & BOOK APPOINTMENT <ShieldCheck className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* Step 4: Confirmation */}
      {step === 4 && createdBooking && (
        <div className="bg-white p-5 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xl text-center space-y-6">
          <div
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mx-auto"
            style={{ background: `${PRIMARY}15` }}
          >
            <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10" style={{ color: PRIMARY }} />
          </div>

          <div>
            <span
              className="text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full"
              style={{ color: PRIMARY, background: `${PRIMARY}12` }}
            >
              BOOKING CONFIRMED
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold mt-3 uppercase tracking-tight" style={{ color: '#0F172A' }}>
              APPOINTMENT SLIP<br />
              <span style={{ color: PRIMARY }}>#{createdBooking.id}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Your appointment has been registered in the Lunar Hospitals EHR system.
            </p>
          </div>

          <div className="max-w-md mx-auto bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200/70 text-left space-y-3 text-xs">
            {[
              { label: 'Doctor', value: createdBooking.doctorName },
              { label: 'Specialty', value: createdBooking.doctorSpecialty, accent: true },
              { label: 'Date & Time', value: `${createdBooking.date} at ${createdBooking.time}` },
              { label: 'Location / Mode', value: createdBooking.location },
              { label: 'Consultation Fee', value: createdBooking.fee },
            ].map(({ label, value, accent }) => (
              <div key={label} className="flex justify-between border-b border-slate-200/60 pb-2 last:border-0 last:pb-0 gap-2">
                <span className="text-slate-500 font-mono shrink-0">{label}</span>
                <span className="font-bold text-right" style={{ color: accent ? PRIMARY : '#0F172A' }}>{value}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <button
              onClick={() => setActiveTab('appointments')}
              className="w-full sm:w-auto text-white font-mono font-bold py-3 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer text-center"
              style={{ background: PRIMARY }}
              onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
              onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
            >
              VIEW MY APPOINTMENTS
            </button>
            <button
              onClick={() => alert(`Appointment Slip #${createdBooking.id} downloaded.`)}
              className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono font-bold py-3 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] transition-colors flex items-center justify-center gap-2 cursor-pointer border border-slate-200 text-center"
            >
              <FileText className="w-4 h-4" style={{ color: PRIMARY }} /> DOWNLOAD SLIP PDF
            </button>
          </div>

          {/* Footer stamp */}
          <div className="text-[8.5px] font-mono tracking-[0.18em] text-slate-400 uppercase text-center">
            PEOPLE | SCIENCE | A HEALTHIER TOMORROW
          </div>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
