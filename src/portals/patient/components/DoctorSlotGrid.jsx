import React from 'react';
import { Clock } from 'lucide-react';

const DEFAULT_PRIMARY = '#0D9488';

export const getLocalDateStr = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export const normalizeRawSlotTime = (slotStr) => {
  if (!slotStr) return '';
  const clean = String(slotStr).trim();
  const match = clean.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (match) {
    return `${match[1].padStart(2, '0')}:${match[2]}`;
  }
  return clean;
};

export const formatSlotTo24h = (dateStr, slotStr) => {
  if (!dateStr || !slotStr) return '';
  const clean = String(slotStr).trim();
  const timeMatch = clean.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (timeMatch) {
    const h = timeMatch[1].padStart(2, '0');
    const m = timeMatch[2];
    return `${dateStr}T${h}:${m}`;
  }
  const match = clean.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (match) {
    let h = parseInt(match[1], 10);
    const m = match[2];
    const period = match[3].toUpperCase();
    if (period === 'PM' && h < 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    const h24 = String(h).padStart(2, '0');
    return `${dateStr}T${h24}:${m}`;
  }
  return `${dateStr}T${clean}`;
};

export const formatSlotTo12h = (slotStr) => {
  if (!slotStr) return '';
  const clean = String(slotStr).trim();
  const match12 = clean.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (match12) return clean;
  const [hStr, mStr] = clean.split(':');
  const hNum = parseInt(hStr, 10);
  if (isNaN(hNum)) return clean;
  let period = 'AM';
  let h12 = hNum;
  if (hNum >= 12) {
    period = 'PM';
    if (hNum > 12) h12 = hNum - 12;
  } else if (hNum === 0) {
    h12 = 12;
  }
  return `${String(h12).padStart(2, '0')}:${(mStr || '00').slice(0, 2)} ${period}`;
};

/**
 * Normalizes raw slots from GET /api/v1/doctor-availability/{doctorId}/slots?date=YYYY-MM-DD.
 * Keeps both Available and Booked slots so Booked slots are shown as disabled/blocked;
 * only filters out slots that have already passed for today's date.
 */
export const processDoctorSlots = (slots, selectedDate) => {
  const todayStr = getLocalDateStr(0);
  const isToday = selectedDate === todayStr;
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();

  return (slots || [])
    .map((s) => {
      const slotTimeRaw = s.SlotTime || s.slotTime || s.time || '';
      const rawTime = normalizeRawSlotTime(slotTimeRaw);
      const display12h = formatSlotTo12h(rawTime);
      const statusRaw = s.SlotStatus || s.slotStatus;
      const status = statusRaw
        ? String(statusRaw).trim()
        : (s.available !== undefined ? (s.available ? 'Available' : 'Booked') : 'Available');
      const isBooked = status.toLowerCase() !== 'available';
      const slotId = s.SlotId || s.slotId || s.id || null;

      let isPast = false;
      if (isToday && rawTime) {
        const [h, m] = rawTime.split(':').map(Number);
        if (!isNaN(h) && !isNaN(m) && (h < currentHour || (h === currentHour && m <= currentMinute))) {
          isPast = true;
        }
      }

      return {
        slotId,
        rawTime,
        display12h,
        isBooked,
        isPast,
        status,
      };
    })
    .filter((s) => Boolean(s.rawTime) && !s.isPast);
};

export const DoctorSlotGrid = ({
  slots = [],
  selectedSlot = '',
  onSelectSlot,
  maxHeightClass = 'max-h-60',
  primaryColor = DEFAULT_PRIMARY,
}) => {
  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 gap-2 ${maxHeightClass} overflow-y-auto pr-1 scrollbar-thin`}>
      {slots.map((slot) => {
        const isSelected =
          !slot.isBooked && (selectedSlot === slot.rawTime || selectedSlot === slot.display12h);

        if (slot.isBooked) {
          return (
            <button
              key={slot.rawTime}
              type="button"
              disabled
              aria-disabled="true"
              className="w-full py-2 px-2.5 rounded-xl text-[10.5px] font-mono border border-slate-200 bg-slate-100 text-slate-400 select-none cursor-not-allowed flex items-center justify-between opacity-60"
              title="This slot is already booked"
            >
              <span className="truncate line-through">{slot.display12h}</span>
              <span className="text-[8.5px] font-bold uppercase text-rose-500 ml-1 shrink-0">Booked</span>
            </button>
          );
        }

        return (
          <button
            key={slot.rawTime}
            type="button"
            onClick={() => onSelectSlot?.(slot.rawTime)}
            className="w-full py-2 px-2.5 rounded-xl text-[10.5px] font-mono font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-[0.98]"
            style={
              isSelected
                ? { background: primaryColor, color: 'white', borderColor: primaryColor }
                : { background: 'white', color: '#334155', borderColor: '#e2e8f0' }
            }
          >
            <Clock className="w-3 h-3 shrink-0" />
            <span className="truncate">{slot.display12h}</span>
          </button>
        );
      })}
    </div>
  );
};

export default DoctorSlotGrid;
