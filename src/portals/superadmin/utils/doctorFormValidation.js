/**
 * Utility functions for Doctor Management Profile Form Validation & Change Detection
 */

export const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
export const MINUTES = ['00', '15', '30', '45'];
export const MERIDIEMS = ['AM', 'PM'];

/**
 * Parses a time string (12-hour or 24-hour) into { hour, minute, meridiem }
 */
export const parseTime = (value) => {
  const str = (value || '').trim();
  // 12-hour format with AM/PM (e.g. "09:00 AM", "2:00 PM", "09:00:00 AM")
  const match12 = /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i.exec(str);
  if (match12) {
    let hour = Number(match12[1]);
    if (hour === 0) hour = 12;
    return { hour, minute: match12[2], meridiem: match12[3].toUpperCase() };
  }
  // 24-hour format (e.g. "14:00", "09:30", "14:00:00")
  const match24 = /^(\d{1,2}):(\d{2})(?::\d{2})?$/i.exec(str);
  if (match24) {
    const rawHour = Number(match24[1]);
    const minute = match24[2];
    const meridiem = rawHour >= 12 ? 'PM' : 'AM';
    let hour = rawHour % 12;
    if (hour === 0) hour = 12;
    return { hour, minute, meridiem };
  }
  return { hour: 9, minute: '00', meridiem: 'AM' };
};

/**
 * Formats { hour, minute, meridiem } to "HH:mm AM/PM"
 */
export const formatTime = ({ hour, minute, meridiem }) =>
  `${String(hour).padStart(2, '0')}:${minute} ${meridiem}`;

/**
 * Converts a time representation to minutes from midnight (0 to 1439)
 */
export const timeToMinutes = (timeVal) => {
  const { hour, minute, meridiem } =
    typeof timeVal === 'object' && timeVal !== null && 'meridiem' in timeVal
      ? timeVal
      : parseTime(timeVal);
  let h = Number(hour);
  const m = Number(minute) || 0;
  const isPM = meridiem === 'PM';
  if (isPM && h < 12) h += 12;
  if (!isPM && h === 12) h = 0;
  return h * 60 + m;
};

/**
 * Converts any time range string into standard "HH:mm AM/PM - HH:mm AM/PM"
 */
export const formatOpdTimings12H = (val) => {
  if (!val) return '09:00 AM - 02:00 PM';
  const parts = String(val).split(/\s*[-–—]\s*/);
  if (parts.length >= 2) {
    const s = parseTime(parts[0]);
    const e = parseTime(parts[1]);
    return `${formatTime(s)} - ${formatTime(e)}`;
  }
  return String(val).trim();
};

/**
 * Validates OPD start and end times:
 * - Ensures both times are provided
 * - Checks that start and end time are not identical
 * - Checks that end time is later than start time (using 24-hr minutes including AM/PM)
 */
export const validateOpdTimings = (rangeStr) => {
  if (!rangeStr || !String(rangeStr).trim()) {
    return 'OPD timings are required';
  }
  const parts = String(rangeStr).split(/\s*[-–—]\s*/);
  if (parts.length < 2 || !parts[0] || !parts[1]) {
    return 'OPD start and end times are required';
  }
  const startObj = parseTime(parts[0]);
  const endObj = parseTime(parts[1]);
  const startMinutes = timeToMinutes(startObj);
  const endMinutes = timeToMinutes(endObj);

  if (startMinutes === endMinutes) {
    return 'OPD start time and end time cannot be the same.';
  }
  if (endMinutes < startMinutes) {
    return 'OPD end time must be later than start time.';
  }
  return null;
};

/**
 * Validates 10-digit Indian mobile number format (starts with 6-9)
 */
export const validateIndianMobile = (phone) => {
  let digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return 'Phone number is required';
  // If it starts with 91 and has 12 digits (country code + 10 digits)
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  }
  if (digits.length !== 10) return 'Enter a valid 10-digit mobile number';
  if (!/^[6-9]\d{9}$/.test(digits)) return 'Enter a valid Indian mobile number starting with 6, 7, 8, or 9';
  return null;
};

/**
 * Normalizes doctor values to ignore insignificant differences such as
 * leading/trailing whitespace, casing where appropriate, and formatting variations.
 */
export const normalizeDoctorValues = (data) => {
  const cleanPhone = String(data.phone || '')
    .replace('+91', '')
    .replace(/\D/g, '')
    .slice(-10);

  // Normalize OPD timings to standard "HH:mm AM/PM - HH:mm AM/PM"
  let normTimings = '';
  if (data.opdTimings) {
    const parts = String(data.opdTimings).split(/\s*[-–—]\s*/);
    if (parts.length >= 2) {
      const s = parseTime(parts[0]);
      const e = parseTime(parts[1]);
      normTimings = `${formatTime(s)} - ${formatTime(e)}`;
    } else {
      normTimings = String(data.opdTimings).trim();
    }
  }

  // Normalize days: sort alphabetically so selection order doesn't cause false positives
  const normDays = Array.isArray(data.selectedDays)
    ? [...data.selectedDays].sort().join(',')
    : '';

  return {
    firstName: String(data.firstName || '').trim(),
    lastName: String(data.lastName || '').trim(),
    gender: String(data.gender || '').trim(),
    specialty: String(data.specialty || '').trim(),
    experience: Number(data.experience ?? 0),
    qualification: String(data.qualification || '').trim(),
    phone: cleanPhone,
    email: String(data.email || '').trim().toLowerCase(),
    consultationFee: Number(data.consultationFee ?? 0),
    roomNumber: String(data.roomNumber || '').trim(),
    licenseNumber: String(data.licenseNumber || '').trim(),
    status: String(data.status || '').trim(),
    selectedDays: normDays,
    opdTimings: normTimings,
  };
};
