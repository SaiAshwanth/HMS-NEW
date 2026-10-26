import React from 'react';

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = ['00', '15', '30', '45'];
const MERIDIEMS = ['AM', 'PM'];

const parseTime = (value) => {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((value || '').trim());
  if (!match) return { hour: 9, minute: '00', meridiem: 'AM' };
  return { hour: Number(match[1]), minute: match[2], meridiem: match[3].toUpperCase() };
};

const formatTime = ({ hour, minute, meridiem }) => `${String(hour).padStart(2, '0')}:${minute} ${meridiem}`;

const selectClass =
  'px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 font-mono';

const TimeSelect = ({ time, onChange }) => (
  <div className="flex items-center gap-1">
    <select value={time.hour} onChange={(e) => onChange({ ...time, hour: Number(e.target.value) })} className={selectClass}>
      {HOURS.map((h) => (
        <option key={h} value={h}>{h}</option>
      ))}
    </select>
    <span className="text-slate-400">:</span>
    <select value={time.minute} onChange={(e) => onChange({ ...time, minute: e.target.value })} className={selectClass}>
      {MINUTES.map((m) => (
        <option key={m} value={m}>{m}</option>
      ))}
    </select>
    <select value={time.meridiem} onChange={(e) => onChange({ ...time, meridiem: e.target.value })} className={`${selectClass} font-semibold`}>
      {MERIDIEMS.map((m) => (
        <option key={m} value={m}>{m}</option>
      ))}
    </select>
  </div>
);

// ponytail: native <select> is already a scrollable picker, no custom wheel-picker widget needed.
export const TimeRangePicker = ({ value, onChange }) => {
  const [startStr, endStr] = (value || '').split(' - ');
  const start = parseTime(startStr);
  const end = parseTime(endStr);

  const emit = (newStart, newEnd) => onChange(`${formatTime(newStart)} - ${formatTime(newEnd)}`);

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <TimeSelect time={start} onChange={(t) => emit(t, end)} />
      <span className="text-xs font-semibold text-slate-500">to</span>
      <TimeSelect time={end} onChange={(t) => emit(start, t)} />
    </div>
  );
};
