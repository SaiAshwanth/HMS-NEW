import React, { useState, useEffect } from 'react';
import { formatPersonName, formatDoctorDisplayName } from '../../../utils/format.jsx';
import { Search, Clock, Stethoscope, AlertCircle, RefreshCw, ArrowRight, X, CalendarCheck } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import adminService from '../services/adminService';
import { usePagedList } from '../hooks/usePagedList';
import { Pagination } from '../../superadmin/components/Pagination.jsx';
import { extractApiError } from '../../superadmin/context/HMSContext.jsx';

// Status values, per the Booking APIs PDF (16 Nov)
const STATUSES = ['Scheduled', 'Booked', 'Rescheduled', 'In Consultation', 'Completed', 'Cancelled', 'NoShow'];

const selectCls =
  'px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600';

const STATUS_STYLES = {
  'In Consultation': 'bg-teal-100 text-teal-800',
  Scheduled: 'bg-amber-100 text-amber-800',
  Booked: 'bg-amber-100 text-amber-800',
  Rescheduled: 'bg-indigo-100 text-indigo-800',
  Completed: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-rose-100 text-rose-700',
  NoShow: 'bg-rose-100 text-rose-700',
};

// "2026-11-17T10:30" (or an ISO string) -> { date: "17 Nov 2026", time: "10:30 am" }
const splitDateTime = (value) => {
  const d = new Date(value);
  if (!value || isNaN(d.getTime())) return { date: '—', time: '—' };
  return {
    date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
  };
};

// One appointment's details, loaded with GET /admin/appointments/:id when a row is clicked.
// Reads camelCase or PascalCase fields, since the API's exact naming may differ; empty fields are left out.
const AppointmentDetailModal = ({ appointmentId, onClose }) => {
  const [apt, setApt] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    adminService
      .getAppointmentById(appointmentId)
      .then((data) => alive && setApt(data))
      .catch((err) => alive && setError(extractApiError(err, 'Could not load this appointment.').message));
    return () => {
      alive = false;
    };
  }, [appointmentId]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const pick = (...keys) => {
    for (const k of keys) {
      const v = apt?.[k];
      if (v !== undefined && v !== null && v !== '') return v;
    }
    return '';
  };
  const { date, time } = splitDateTime(apt?.appointmentDateTime);
  const when = (v) => (v ? `${splitDateTime(v).date}, ${splitDateTime(v).time}` : '');
  const age = pick('PatientAge', 'patientAge');
  const fee = pick('ConsultationFee', 'consultationFee');

  const sections = apt && [
    [
      'Appointment',
      [
        ['Appointment ID', pick('appointmentId')],
        ['Appointment No.', pick('AppointmentNumber', 'appointmentNumber')],
        ['Token', pick('TokenNumber', 'tokenNumber')],
        ['Date', date],
        ['Time', time],
        ['Visit Type', pick('AppointmentType', 'appointmentType')],
        ['Reason', pick('reason')],
        ['Booked Via', pick('Source', 'source', 'BookedVia', 'bookedVia')],
      ],
    ],
    [
      'Patient',
      [
        ['Name', apt.patientName ? formatPersonName(apt.patientName) : ''],
        ['MRN', pick('PatientMRN', 'patientMRN')],
        ['Phone', pick('PatientPhone', 'patientPhone')],
        ['Gender', pick('PatientGender', 'patientGender')],
        ['Age', age !== '' ? `${age} yrs` : ''],
        ['Patient ID', pick('patientId')],
      ],
    ],
    [
      'Doctor',
      [
        ['Name', apt.doctorName ? formatDoctorDisplayName(apt.doctorName) : ''],
        ['Speciality', pick('Specialization', 'specialization', 'department')],
        ['Consultation Fee', fee !== '' ? `₹${Number(fee).toLocaleString('en-IN')}` : ''],
        ['Doctor ID', pick('doctorId')],
      ],
    ],
    [
      'Record',
      [
        ['Created', when(pick('CreatedAt', 'createdAt'))],
        ['Last Updated', when(pick('UpdatedAt', 'updatedAt'))],
        ['Rescheduled From', when(pick('RescheduledFrom', 'rescheduledFrom', 'PreviousAppointmentDateTime'))],
      ],
    ],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[calc(100dvh-2rem)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold leading-tight truncate">Appointment Details</h2>
              <p className="text-xs text-slate-300 font-mono truncate">
                {(apt && pick('AppointmentNumber', 'appointmentNumber')) || `#${appointmentId}`}
              </p>
            </div>
            {apt?.status && (
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                  STATUS_STYLES[apt.status] || 'bg-slate-100 text-slate-700'
                }`}
              >
                {apt.status}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {error ? (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          ) : !apt ? (
            <div className="py-10 text-center text-xs text-slate-400">
              <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-teal-600" />
              Loading appointment...
            </div>
          ) : (
            sections.map(([title, rows]) => {
              const filled = rows.filter(([, v]) => v !== '' && v !== null && v !== undefined);
              return (
                filled.length > 0 && (
                  <div key={title}>
                    <div className="pb-2 mb-3 border-b border-slate-100 text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                      {title}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                      {filled.map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-3 border-b border-slate-50 pb-1.5">
                          <span className="text-slate-500">{label}</span>
                          <span className="font-semibold text-slate-900 text-right break-words">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

// Every appointment, server-paged like Patient Management: search, status, doctor, from–to date.
export const AdminAppointmentsView = () => {
  const { setIsBookingModalOpen, appointmentsVersion, doctors = [] } = useAdmin();
  const [doctorId, setDoctorId] = useState('');
  const [openAppointmentId, setOpenAppointmentId] = useState(null); // details popup
  const [searchQuery, setSearchQuery] = useState(''); // local: each page searches on its own
  const [status, setStatus] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // A To date before the From date is shown as an error and not sent
  const dateError = fromDate && toDate && toDate < fromDate ? 'To date cannot be before From date.' : '';

  const {
    items: appointments,
    total: totalMatches,
    overallTotal,
    loading,
    error,
    reload,
  } = usePagedList(adminService.getAppointmentsPage, {
    page: currentPage,
    pageSize,
    search: searchQuery.trim(),
    status,
    doctorId,
    fromDate: dateError ? '' : fromDate,
    toDate: dateError ? '' : toDate,
  });

  // Back to page 1 when search or filters change; clamp when the list shrinks
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, status, doctorId, fromDate, toDate]);

  // A booking from the Book Appointment popup reloads the list
  useEffect(() => {
    if (appointmentsVersion) reload();
  }, [appointmentsVersion, reload]);

  const totalPages = Math.max(1, Math.ceil(totalMatches / pageSize));
  useEffect(() => {
    if (!loading && currentPage > totalPages) setCurrentPage(totalPages);
  }, [loading, totalPages, currentPage]);

  const hasFilters = searchQuery || status || doctorId || fromDate || toDate;
  const clearFilters = () => {
    setSearchQuery('');
    setStatus('');
    setDoctorId('');
    setFromDate('');
    setToDate('');
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">OPD & Clinical Appointments</h1>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
              {overallTotal ?? 0} Total Appointments
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Every outpatient appointment, its consulting physician, time slot and token number.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={reload}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-700 bg-white border border-teal-300 hover:bg-teal-50 rounded-lg transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh API</span>
          </button>
          {/* Opens the Admin Book Appointment popup */}
          <button
            onClick={() => setIsBookingModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono tracking-widest font-semibold text-slate-800 bg-white border border-slate-300 rounded-full hover:border-teal-700 hover:text-teal-800 hover:bg-teal-50/50 transition-all cursor-pointer shadow-xs whitespace-nowrap shrink-0"
          >
            <span>BOOK APPOINTMENT</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-700" />
          </button>
        </div>
      </div>

      {/* Search, status and date range */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-end justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by patient, MRN, phone, doctor, token or appointment #..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
            />
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectCls} aria-label="Status">
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className={`${selectCls} max-w-[200px]`}
              aria-label="Doctor"
            >
              <option value="">All Doctors</option>
              {doctors.map((d) => (
                <option key={d.doctorId} value={d.doctorId}>
                  {formatDoctorDisplayName(d.name)}
                </option>
              ))}
            </select>
            <label className="text-[11px] font-semibold text-slate-600">
              From
              <input
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={(e) => setFromDate(e.target.value)}
                className={`${selectCls} ml-1.5 font-mono ${dateError ? 'border-rose-400 bg-rose-50/30' : ''}`}
              />
            </label>
            <label className="text-[11px] font-semibold text-slate-600">
              To
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => setToDate(e.target.value)}
                className={`${selectCls} ml-1.5 font-mono ${dateError ? 'border-rose-400 bg-rose-50/30' : ''}`}
              />
            </label>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
        {dateError && <p className="text-[11px] text-rose-600">{dateError}</p>}
      </div>

      {/* Live API notice */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Appointments Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Token / Apt ID</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Doctor & Department</th>
                <th className="py-3 px-3">Date & Time</th>
                <th className="py-3 px-3">Visit Type</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading && appointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-teal-600" />
                    Loading appointments...
                  </td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    {hasFilters ? 'No appointments match your search or filters.' : 'No appointments found.'}
                  </td>
                </tr>
              ) : (
                appointments.map((apt) => {
                  const { date, time } = splitDateTime(apt.appointmentDateTime);
                  return (
                    <tr
                      key={apt.appointmentId}
                      onClick={() => setOpenAppointmentId(apt.appointmentId)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-mono whitespace-nowrap">
                        <span className="font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 mr-2">
                          #{apt.tokenNumber || '—'}
                        </span>
                        <span className="text-slate-500 text-[11px]">{apt.appointmentNumber}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{formatPersonName(apt.patientName)}</div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {apt.patientMRN || apt.PatientMRN || `ID: #${apt.patientId}`}
                          {(apt.patientPhone || apt.PatientPhone) && ` · ${apt.patientPhone || apt.PatientPhone}`}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          <span>{formatDoctorDisplayName(apt.doctorName)}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{apt.department}</div>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="font-mono text-slate-700 flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{time}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{date}</div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] whitespace-nowrap">
                          {apt.appointmentType || apt.AppointmentType || 'OPD'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full inline-block whitespace-nowrap ${
                            STATUS_STYLES[apt.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 text-[11px] max-w-[200px] truncate" title={apt.reason || ''}>
                        {apt.reason || '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalRecords={totalMatches}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setCurrentPage(1);
          }}
          recordLabel="appointments"
        />
      </div>

      {openAppointmentId && (
        <AppointmentDetailModal appointmentId={openAppointmentId} onClose={() => setOpenAppointmentId(null)} />
      )}
    </div>
  );
};

export default AdminAppointmentsView;
