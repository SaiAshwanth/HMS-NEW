import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import { Calendar, Clock, Video, MapPin, FileText, XCircle, RefreshCw, X, ArrowRight, Home } from 'lucide-react';

const PRIMARY = '#0D9488';
const PRIMARY_DARK = '#0F766E';
const ff = "'Plus Jakarta Sans', system-ui, sans-serif";


const MyAppointments = () => {
  const { appointments, cancelAppointment, rescheduleAppointment, setActiveTab } = usePatient();
  const [activeFilter, setActiveFilter] = useState('Upcoming');
  const [rescheduleModalAppt, setRescheduleModalAppt] = useState(null);
  const [newRescheduleDate, setNewRescheduleDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newRescheduleTime, setNewRescheduleTime] = useState('02:00 PM');
  const [summaryNotesAppt, setSummaryNotesAppt] = useState(null);

  const filteredAppointments = appointments.filter((apt) => {
    if (activeFilter === 'Upcoming') return apt.status === 'Upcoming';
    if (activeFilter === 'Completed') return apt.status === 'Completed';
    if (activeFilter === 'Cancelled') return apt.status === 'Cancelled';
    return true;
  });

  const handleConfirmReschedule = (e) => {
    e.preventDefault();
    if (!rescheduleModalAppt) return;
    rescheduleAppointment(rescheduleModalAppt.id, newRescheduleDate, newRescheduleTime);
    setRescheduleModalAppt(null);
  };

  const statusStyle = (status) => {
    if (status === 'Upcoming') return { color: PRIMARY, background: `${PRIMARY}12` };
    if (status === 'Completed') return { color: '#0D9488', background: '#CCFBF1' };
    return { color: '#E11D48', background: '#FFF1F2' };
  };

  return (
    <div className="space-y-6" style={{ fontFamily: ff, color: '#0F172A' }}>


      {/* Header & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[9px] font-mono tracking-[0.2em] font-bold uppercase" style={{ color: PRIMARY }}>
              LUNAR HOSPITALS — PATIENT PORTAL
            </span>
          </div>
          <h2 className="text-2xl font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
            MY APPOINTMENTS
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage consultations, review past notes, or reschedule dates.
          </p>
        </div>

        {/* Actions & Filter Pills */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-300 hover:bg-teal-50/50 text-xs font-bold font-mono uppercase tracking-wider transition-all shadow-2xs cursor-pointer shrink-0"
          >
            <Home className="w-3.5 h-3.5 text-teal-600" />
            <span>Back to Home</span>
          </button>

          <div className="flex bg-white p-1 rounded-xl border border-slate-200/80 shadow-xs overflow-x-auto max-w-full scrollbar-none" style={{ WebkitOverflowScrolling: 'touch' }}>
            {['Upcoming', 'Completed', 'Cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className="px-3 sm:px-4 py-2 text-[10.5px] font-mono font-bold rounded-lg uppercase tracking-wide transition-all cursor-pointer whitespace-nowrap shrink-0"
                style={
                  activeFilter === tab
                    ? { background: PRIMARY, color: 'white' }
                    : { color: '#64748b' }
                }
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Appointment Cards */}
      {filteredAppointments.length === 0 ? (
        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200/80 text-center space-y-4">
          <div
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mx-auto"
            style={{ background: `${PRIMARY}12` }}
          >
            <Calendar className="w-7 h-7 sm:w-8 sm:h-8" style={{ color: PRIMARY }} />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
              No {activeFilter} Appointments
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-sm mx-auto">
              You do not have any appointments under the "{activeFilter}" filter right now.
            </p>
          </div>
          {activeFilter === 'Upcoming' && (
            <button
              onClick={() => setActiveTab('book')}
              className="text-white font-mono font-bold py-2.5 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer inline-flex items-center gap-2 group"
              style={{ background: PRIMARY }}
              onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
              onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
            >
              BOOK NEW APPOINTMENT <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredAppointments.map((apt) => (
            <div
              key={apt.id}
              className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6"
            >
              <div className="flex items-start gap-3.5 sm:gap-4">
                <img
                  src={apt.doctorAvatar}
                  alt={apt.doctorName}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1">
                    <span
                      className="text-[9.5px] font-mono font-bold px-2 py-0.5 rounded-md"
                      style={{ color: PRIMARY, background: `${PRIMARY}10` }}
                    >
                      {apt.id}
                    </span>
                    <span
                      className="text-[9.5px] font-mono font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wide"
                      style={statusStyle(apt.status)}
                    >
                      {apt.status}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">{apt.doctorName}</h3>
                  <p className="text-xs font-bold" style={{ color: PRIMARY }}>{apt.doctorSpecialty}</p>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-2 text-[10.5px] sm:text-[11px] font-semibold text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: PRIMARY }} />
                      <span>{apt.date} at {apt.time}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {apt.mode === 'Video Call' ? (
                        <Video className="w-3.5 h-3.5 shrink-0" style={{ color: PRIMARY }} />
                      ) : (
                        <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: PRIMARY }} />
                      )}
                      <span>{apt.location}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-3.5 md:pt-0 border-t md:border-0 border-slate-100 w-full md:w-auto">
                {apt.status === 'Upcoming' && (
                  <>
                    {apt.mode === 'Video Call' && (
                      <button
                        onClick={() => alert(`Launching Virtual Video Telehealth Room for Appointment ${apt.id}...`)}
                        className="text-white font-mono font-bold px-3.5 py-2 rounded-full text-[10px] uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        style={{ background: '#059669' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#047857'}
                        onMouseLeave={e => e.currentTarget.style.background = '#059669'}
                      >
                        <Video className="w-3.5 h-3.5" /> JOIN CALL
                      </button>
                    )}
                    <button
                      onClick={() => { setRescheduleModalAppt(apt); setNewRescheduleDate(apt.date); setNewRescheduleTime(apt.time); }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono font-semibold px-3.5 py-2 rounded-full text-[10px] uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-200"
                    >
                      <RefreshCw className="w-3.5 h-3.5" style={{ color: PRIMARY }} /> RESCHEDULE
                    </button>
                    <button
                      onClick={() => { if (confirm(`Cancel appointment ${apt.id}?`)) cancelAppointment(apt.id); }}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-mono font-semibold px-3.5 py-2 rounded-full text-[10px] uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-rose-200"
                    >
                      <XCircle className="w-3.5 h-3.5" /> CANCEL
                    </button>
                  </>
                )}
                {apt.status === 'Completed' && (
                  <button
                    onClick={() => setSummaryNotesAppt(apt)}
                    className="font-mono font-bold px-4 py-2 rounded-full text-[10px] uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors cursor-pointer border"
                    style={{ color: PRIMARY, borderColor: PRIMARY, background: 'transparent' }}
                    onMouseEnter={e => { e.currentTarget.style.background = PRIMARY; e.currentTarget.style.color = 'white'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = PRIMARY; }}
                  >
                    <FileText className="w-3.5 h-3.5" /> VIEW DOCTOR NOTES
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleModalAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-3.5 sm:p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200/80 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="font-extrabold uppercase tracking-tight text-slate-900">RESCHEDULE APPOINTMENT</h3>
              <button onClick={() => setRescheduleModalAppt(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-500">Change date & time for <strong style={{ color: PRIMARY }}>{rescheduleModalAppt.doctorName}</strong>.</p>
            <form onSubmit={handleConfirmReschedule} className="space-y-4">
              <div>
                <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">New Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={newRescheduleDate}
                  onChange={(e) => setNewRescheduleDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">New Time Slot</label>
                <select
                  value={newRescheduleTime}
                  onChange={(e) => setNewRescheduleTime(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none"
                >
                  <option value="09:30 AM">09:30 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="04:30 PM">04:30 PM</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full text-white font-mono font-bold py-3 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] cursor-pointer"
                style={{ background: PRIMARY }}
                onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
                onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
              >
                CONFIRM RESCHEDULE
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Summary Notes Modal */}
      {summaryNotesAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200/80 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="font-extrabold uppercase tracking-tight text-slate-900">CONSULTATION NOTES</h3>
              <button onClick={() => setSummaryNotesAppt(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-bold" style={{ color: PRIMARY }}>{summaryNotesAppt.doctorName} • {summaryNotesAppt.doctorSpecialty}</p>
              <p className="text-slate-500 text-xs font-mono">Date: {summaryNotesAppt.date}</p>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-700 leading-relaxed font-mono text-xs">
                {summaryNotesAppt.summaryNotes || 'No physician notes filed.'}
              </div>
            </div>
            <button
              onClick={() => setSummaryNotesAppt(null)}
              className="w-full text-white font-mono font-bold py-2.5 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] cursor-pointer"
              style={{ background: PRIMARY }}
              onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
              onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
            >
              CLOSE NOTES
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
