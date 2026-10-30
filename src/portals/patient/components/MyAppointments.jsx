import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import { Calendar, Clock, Video, MapPin, FileText, XCircle, RefreshCw, X, ArrowRight, Home } from 'lucide-react';

const PRIMARY = '#0D9488';
const PRIMARY_DARK = '#0F766E';
const ff = "'Plus Jakarta Sans', system-ui, sans-serif";


const MyAppointments = () => {
  const { appointments = [], cancelAppointment, fetchAppointments, isLoadingAppointments, setActiveTab } = usePatient();
  const [activeFilter, setActiveFilter] = useState('All');
  const [cancellingId, setCancellingId] = useState(null);
  const [cancelError, setCancelError] = useState('');
  const [summaryNotesAppt, setSummaryNotesAppt] = useState(null);
  const [rescheduleModalAppt, setRescheduleModalAppt] = useState(null);
  const [newRescheduleDate, setNewRescheduleDate] = useState('');
  const [newRescheduleTime, setNewRescheduleTime] = useState('09:30 AM');

  const handleConfirmReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleModalAppt) return;
    alert(`Reschedule request for ${rescheduleModalAppt.doctorName} on ${newRescheduleDate} at ${newRescheduleTime} submitted.`);
    setRescheduleModalAppt(null);
  };

  const filteredAppointments = (appointments || []).filter((apt) => {
    if (!apt) return false;
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Scheduled') return apt.status === 'Scheduled' || apt.status === 'Rescheduled' || apt.status === 'Upcoming';
    if (activeFilter === 'Completed') return apt.status === 'Completed';
    if (activeFilter === 'Cancelled') return apt.status === 'Cancelled';
    return apt.status === activeFilter;
  });

  const handleCancel = async (apt) => {
    setCancelError('');
    if (!window.confirm(`Are you sure you want to cancel your appointment #${apt.rawId || apt.id} with ${apt.doctorName}?`)) {
      return;
    }

    const idToCancel = apt.rawId || apt.appointmentId || apt.id;
    setCancellingId(idToCancel);
    try {
      await cancelAppointment(idToCancel);
    } catch (err) {
      setCancelError(err.message || 'Failed to cancel appointment.');
    } finally {
      setCancellingId(null);
    }
  };

  const statusStyle = (status) => {
    if (status === 'Scheduled' || status === 'Upcoming') return { color: PRIMARY, background: `${PRIMARY}12` };
    if (status === 'Rescheduled') return { color: '#0891B2', background: '#E0F2FE' };
    if (status === 'Completed') return { color: '#059669', background: '#D1FAE5' };
    if (status === 'NoShow') return { color: '#D97706', background: '#FEF3C7' };
    return { color: '#E11D48', background: '#FFF1F2' };
  };

  const canCancel = (status) => status === 'Scheduled' || status === 'Rescheduled' || status === 'Upcoming';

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
            Manage your hospital consultations, track appointment status, or review past visits.
          </p>
        </div>

        {/* Actions & Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchAppointments}
              disabled={isLoadingAppointments}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-300 text-[11px] sm:text-xs font-bold font-mono uppercase tracking-wider transition-all shadow-2xs cursor-pointer disabled:opacity-50"
              title="Refresh Appointments"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-teal-600 ${isLoadingAppointments ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-300 hover:bg-teal-50/50 text-[11px] sm:text-xs font-bold font-mono uppercase tracking-wider transition-all shadow-2xs cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-teal-600" />
              <span>Home</span>
            </button>
          </div>

          <div className="flex overflow-x-auto max-w-full scrollbar-none bg-white p-1 rounded-xl border border-slate-200/80 shadow-xs">
            {['All', 'Scheduled', 'Completed', 'Cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className="px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-[10.5px] font-mono font-bold rounded-lg uppercase tracking-wide whitespace-nowrap transition-all cursor-pointer"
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

      {/* Cancel Error Alert */}
      {cancelError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between">
          <span>{cancelError}</span>
          <button onClick={() => setCancelError('')} className="text-rose-500 hover:text-rose-700 text-xs font-bold">Dismiss</button>
        </div>
      )}

      {/* Appointment Cards */}
      {isLoadingAppointments && appointments.length === 0 ? (
        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200/80 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">Fetching Appointments...</p>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200/80 text-center space-y-4">
          <div
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mx-auto"
            style={{ background: `${PRIMARY}12` }}
          >
            <Calendar className="w-7 h-7 sm:w-8 sm:h-8" style={{ color: PRIMARY }} />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
              No {activeFilter === 'All' ? '' : activeFilter} Appointments
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-sm mx-auto">
              You do not have any appointments under the "{activeFilter}" filter right now.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('book')}
            className="w-full sm:w-auto justify-center text-white font-mono font-bold py-2.5 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer inline-flex items-center gap-2 group"
            style={{ background: PRIMARY }}
            onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
            onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
          >
            BOOK NEW APPOINTMENT <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredAppointments.map((apt) => {
            const isCancelling = cancellingId === (apt.rawId || apt.appointmentId || apt.id);

            return (
              <div
                key={apt.id || apt.rawId}
                className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6"
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <img
                    src={apt.doctorAvatar}
                    alt={apt.doctorName}
                    className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 sm:gap-2 mb-1 flex-wrap">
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
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900 truncate">{apt.doctorName}</h3>
                    <p className="text-xs font-bold" style={{ color: PRIMARY }}>{apt.doctorSpecialty}</p>

                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-4 mt-2 text-[11px] font-semibold text-slate-500">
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
                        <span className="truncate">{apt.location}</span>
                      </div>
                      {apt.reason && (
                        <div className="w-full text-slate-600 text-xs mt-1 bg-slate-50 p-2 rounded-lg border border-slate-100 break-words">
                          <strong>Reason:</strong> {apt.reason}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions: Cancel button ONLY for Scheduled & Rescheduled */}
                <div className="flex flex-wrap items-center gap-2 pt-3 md:pt-0 border-t md:border-0 border-slate-100">
                  {canCancel(apt.status) && (
                    <button
                      onClick={() => handleCancel(apt)}
                      disabled={isCancelling}
                      className="w-full sm:w-auto justify-center bg-rose-50 hover:bg-rose-100 text-rose-700 font-mono font-semibold px-4 py-2.5 sm:py-2 rounded-full text-[10px] uppercase tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer border border-rose-200 disabled:opacity-50"
                    >
                      {isCancelling ? (
                        <>
                          <span className="w-3 h-3 border-2 border-rose-600 border-t-transparent rounded-full animate-spin" />
                          CANCELLING...
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> CANCEL APPOINTMENT
                        </>
                      )}
                    </button>
                  )}
                  {apt.status === 'Completed' && (
                    <button
                      onClick={() => setSummaryNotesAppt(apt)}
                      className="w-full sm:w-auto justify-center font-mono font-bold px-4 py-2.5 sm:py-2 rounded-full text-[10px] uppercase tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer border"
                      style={{ color: PRIMARY, borderColor: PRIMARY, background: 'transparent' }}
                      onMouseEnter={e => { e.currentTarget.style.background = PRIMARY; e.currentTarget.style.color = 'white'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = PRIMARY; }}
                    >
                      <FileText className="w-3.5 h-3.5" /> VIEW DOCTOR NOTES
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleModalAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-4 sm:p-6 shadow-2xl border border-slate-200/80 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="font-extrabold uppercase tracking-tight text-slate-900 text-base sm:text-lg">RESCHEDULE APPOINTMENT</h3>
              <button onClick={() => setRescheduleModalAppt(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">Change date & time for <strong style={{ color: PRIMARY }}>{rescheduleModalAppt.doctorName}</strong>.</p>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-2xl border border-slate-200/80 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="font-extrabold uppercase tracking-tight text-slate-900 text-base sm:text-lg">CONSULTATION NOTES</h3>
              <button onClick={() => setSummaryNotesAppt(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-bold text-xs sm:text-sm" style={{ color: PRIMARY }}>{summaryNotesAppt.doctorName} • {summaryNotesAppt.doctorSpecialty}</p>
              <p className="text-slate-500 text-xs font-mono">Date: {summaryNotesAppt.date}</p>
              <div className="p-3 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-700 leading-relaxed font-mono text-xs break-words">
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
