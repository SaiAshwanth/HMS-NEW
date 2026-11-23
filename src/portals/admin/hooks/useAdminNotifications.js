import { useState, useEffect, useCallback, useRef } from 'react';
import adminService from '../services/adminService';
import { getUserDisplayName } from '../../../utils/format.jsx';

// ponytail: the backend has no notifications API, so the bell is built from the newest rows of the real lists
// (appointments by createdAt / updatedAt, patients and doctors newest first) and polled every minute.
// Ceiling: only the 100 appointments with the latest dates are scanned; add a notifications endpoint when that falls short.
const POLL_MS = 60000;
const STATUS_EVENTS = ['Cancelled', 'Rescheduled', 'In Consultation', 'Completed', 'NoShow'];

// The API sends hospital-local times with a trailing Z, so they are shown as received (UTC = no shift).
export const formatNotificationTime = (at) => {
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', { timeZone: 'UTC', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true });
};

const buildEvents = (appointments, patients, doctors) => {
  const events = [];
  appointments.forEach((a) => {
    const createdAt = a.CreatedAt ?? a.createdAt;
    const updatedAt = a.UpdatedAt ?? a.updatedAt;
    const when = formatNotificationTime(a.appointmentDateTime);
    const who = `${a.patientName} with ${a.doctorName}`;
    if (createdAt)
      events.push({ key: `apt-new-${a.id}`, kind: 'appointment', id: a.id, at: createdAt, title: 'New appointment booked', text: `${who} · ${when}` });
    if (updatedAt && updatedAt !== createdAt && STATUS_EVENTS.includes(a.status))
      events.push({ key: `apt-${a.status}-${a.id}`, kind: 'appointment', id: a.id, at: updatedAt, status: a.status, title: `Appointment ${a.status}`, text: `${who} · ${when}` });
  });
  patients.forEach((p) => {
    if (p.createdAt)
      events.push({ key: `pat-${p.id}`, kind: 'patient', record: p, at: p.createdAt, title: 'New patient registered', text: `${p.FullName || p.name} · ${p.mrn}` });
  });
  doctors.forEach((d) => {
    if (d.createdAt)
      events.push({ key: `doc-${d.id}`, kind: 'doctor', record: d, at: d.createdAt, title: 'New doctor registered', text: `${d.DoctorName || d.name} · ${d.specialty}` });
  });
  // ISO strings in one format sort correctly as text
  return events.sort((x, y) => String(y.at).localeCompare(String(x.at))).slice(0, 30);
};

/**
 * Real-data notifications for the Admin bell.
 * reloadKey: reload when it changes (e.g. appointmentsVersion after a booking).
 * onNew(event): called for the newest event that arrived since the last poll (not on the first load).
 */
export const useAdminNotifications = ({ user, reloadKey, onNew }) => {
  const storageKey = `adminNotificationsReadAt:${user?.id ?? user?.username ?? getUserDisplayName(user)}`;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [readAt, setReadAt] = useState(() => {
    try {
      return localStorage.getItem(storageKey) || '';
    } catch {
      return '';
    }
  });
  const newestRef = useRef(null); // newest event time from the previous load; null = first load
  const onNewRef = useRef(onNew);
  onNewRef.current = onNew;

  const load = useCallback(async () => {
    setLoading(true);
    // each list fails on its own, so one broken endpoint doesn't empty the bell
    const [apts, pats, docs] = await Promise.all([
      adminService.getAppointmentsPage({ page: 1, pageSize: 100 }).then((r) => r.items).catch(() => null),
      adminService.getPatientsPage({ page: 1, pageSize: 10 }).then((r) => r.items).catch(() => null),
      adminService.getDoctorsPage({ page: 1, pageSize: 10 }).then((r) => r.items).catch(() => null),
    ]);
    setLoading(false);
    if (!apts && !pats && !docs) {
      setError('Could not load notifications.');
      return;
    }
    setError('');
    const events = buildEvents(apts || [], pats || [], docs || []);
    const newest = events[0]?.at || '';
    if (newestRef.current !== null && newest > newestRef.current) onNewRef.current?.(events[0]);
    newestRef.current = newest;
    setItems(events);
  }, []);

  useEffect(() => {
    load();
  }, [load, reloadKey]);

  useEffect(() => {
    const timer = setInterval(() => document.visibilityState === 'visible' && load(), POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  const markAllRead = useCallback(() => {
    const newest = items[0]?.at;
    if (!newest || newest <= readAt) return;
    setReadAt(newest);
    try {
      localStorage.setItem(storageKey, newest);
    } catch {
      /* private mode: read state lasts this session only */
    }
  }, [items, readAt, storageKey]);

  const unreadCount = items.filter((e) => e.at > readAt).length;
  return { items, loading, error, readAt, unreadCount, reload: load, markAllRead };
};
