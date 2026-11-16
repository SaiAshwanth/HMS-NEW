import React from 'react';
import {
  HOURS,
  MINUTES,
  MERIDIEMS,
  parseTime,
  formatTime,
  timeToMinutes
} from '../utils/doctorFormValidation.js';

export { parseTime, formatTime, timeToMinutes };

const TimeSelect = ({ time, onChange, selectClass, name = 'opdTimings' }) => {
  const minuteOptions = MINUTES.includes(time.minute)
    ? MINUTES
    : Array.from(new Set([time.minute, ...MINUTES])).sort();

  return (
    <div className="flex items-center gap-1">
      <select
        name={name}
        value={time.hour}
        onChange={(e) => onChange({ ...time, hour: Number(e.target.value) })}
        className={selectClass}
      >
        {HOURS.map((h) => (
          <option key={h} value={h}>{h}</option>
        ))}
      </select>
      <span className="text-slate-400">:</span>
      <select
        name={name}
        value={time.minute}
        onChange={(e) => onChange({ ...time, minute: e.target.value })}
        className={selectClass}
      >
        {minuteOptions.map((m) => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>
      <select
        name={name}
        value={time.meridiem}
        onChange={(e) => onChange({ ...time, meridiem: e.target.value })}
        className={`${selectClass} font-semibold`}
      >
        {MERIDIEMS.map((m) => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>
    </div>
  );
};

// native <select> is already a scrollable picker, no custom wheel-picker widget needed.
export const TimeRangePicker = ({ value, onChange, error }) => {
  const parts = String(value || '').split(/\s*[-–—]\s*/);
  const start = parseTime(parts[0]);
  const end = parseTime(parts[1]);

  const emit = (newStart, newEnd) => onChange(`${formatTime(newStart)} - ${formatTime(newEnd)}`);

  const selectClass = `px-2 py-1.5 text-xs bg-white border rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-mono transition-colors ${
    error ? 'border-rose-400 bg-rose-50/20 text-rose-900' : 'border-slate-200 focus:border-teal-600 text-slate-800'
  }`;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <TimeSelect time={start} onChange={(t) => emit(t, end)} selectClass={selectClass} name="opdTimings" />
      <span className="text-xs font-semibold text-slate-500">to</span>
      <TimeSelect time={end} onChange={(t) => emit(start, t)} selectClass={selectClass} name="opdTimings" />
    </div>
  );
};
