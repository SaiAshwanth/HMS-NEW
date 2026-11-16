import { create } from 'zustand';
import axiosInstance from '../axios/axios';
import { initialDoctors, HOSPITAL_DEPARTMENTS } from '../portals/superadmin/data/mockData';
import { DOCTORS_DATA } from '../features/doctors/data/doctors';

/**
 * Normalizes a raw doctor record from /doctors API into standard UI shape
 * compatible with AppointmentWizard, PatientRegisterModal, and DoctorsPreview.
 */
export const normalizeLandingDoctor = (doc, idx = 0) => {
  const rawId = doc.DoctorId ?? doc.doctorId ?? doc.id ?? idx + 1;
  const numId = Number(rawId) || rawId;
  const strId = String(rawId);

  const firstName = doc.first_name || doc.FirstName || doc.firstName || '';
  const lastName = doc.last_name || doc.LastName || doc.lastName || '';
  let name = doc.DoctorName || doc.doctorName || doc.name || doc.fullName || doc.FullName || '';

  if (!name && (firstName || lastName)) {
    name = `Dr. ${[firstName, lastName].filter(Boolean).join(' ')}`.trim();
  } else if (name && !name.startsWith('Dr.')) {
    name = `Dr. ${name}`;
  } else if (!name) {
    name = `Dr. Specialist ${rawId}`;
  }

  const spec =
    doc.Specialization ||
    doc.specialization ||
    doc.specialty ||
    doc.department ||
    'General Medicine';

  const fee = Number(doc.ConsultationFee ?? doc.consultationFee ?? doc.consultation_fee ?? doc.fee ?? 1000) || 1000;

  const rawDays = doc.AvailableDays || doc.availableDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const availableDays = Array.isArray(rawDays)
    ? rawDays.map((d) => String(d).trim().slice(0, 3)).filter(Boolean)
    : String(rawDays).split(',').map((d) => d.trim().slice(0, 3)).filter(Boolean);

  const timings =
    doc.ShiftTime || doc.shiftTime || doc.OpdTimings || doc.opdTimings || '09:00 AM - 02:00 PM';
  const room = doc.OpdCabin || doc.roomNumber || doc.opdCabin || 'OPD Suite 201';
  const qual = doc.qualificationDegree || doc.qualification || doc.QualificationDegree || 'MBBS, MD';
  const exp = Number(doc.yearsOfExperience ?? doc.years_of_experience ?? doc.experience ?? 8);
  const rating = Number(doc.rating ?? 4.9);
  const duty = doc.DutyStatus || doc.dutyStatus || doc.status || 'On Duty';
  const isActive = doc.isActive !== false && doc.status !== 'Inactive' && duty !== 'Inactive';

  // Fallback image from static list if avatar is missing
  const fallbackStatic = DOCTORS_DATA[idx % DOCTORS_DATA.length] || DOCTORS_DATA[0];
  const image = doc.avatar || doc.image || fallbackStatic?.image || '/assets/doctor-profile.png';

  return {
    ...doc,
    id: numId,
    strId,
    doctorId: strId,
    DoctorId: numId,
    name,
    first_name: firstName,
    last_name: lastName,
    firstName,
    lastName,
    specialty: spec,
    specialization: spec,
    department: spec,
    consultationFee: fee,
    fee,
    availableDays: availableDays.length > 0 ? availableDays : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    opdTimings: timings,
    shiftTime: timings,
    roomNumber: room,
    opdCabin: room,
    qualification: qual,
    qualifications: Array.isArray(qual) ? qual : String(qual).split(',').map((q) => q.trim()).filter(Boolean),
    experience: exp,
    yearsOfExperience: exp,
    rating,
    dutyStatus: duty,
    status: duty,
    image,
    avatar: image,
    isActive,
    _isLive: Boolean(doc._isLive ?? true),
  };
};

export const useLandingStore = create((set, get) => ({
  // Data Collections
  doctors: (() => {
    try {
      const cached = sessionStorage.getItem('hms_db_doctors_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) { }
    return (initialDoctors || []).map((d, i) => normalizeLandingDoctor(d, i));
  })(),
  specialities: HOSPITAL_DEPARTMENTS || [],

  // Loading & Error States
  isLoadingDoctors: false,
  isLoadingSpecialities: false,
  doctorsError: null,
  specialitiesError: null,
  hasFetchedDoctors: false,
  hasFetchedSpecialities: false,
  inFlightDoctorPromise: null,
  inFlightSpecPromise: null,

  /**
   * 1. Fetch Doctors Catalog ONCE with in-flight deduplication & session caching.
   * Public API: GET /patient-appointments/landing-doctors (Per 16 Nov 2026 Spec).
   * Concurrent callers await the exact same promise instead of making multiple HTTP calls.
   */
  fetchDoctors: async (specialization = 'All', force = false) => {
    const state = get();
    const isFiltered = Boolean(specialization && specialization !== 'All');

    if (!force && !isFiltered && state.hasFetchedDoctors && state.doctors.length > 0) {
      return state.doctors;
    }

    if (!isFiltered && state.inFlightDoctorPromise) {
      return state.inFlightDoctorPromise;
    }

    const promise = (async () => {
      set({ isLoadingDoctors: true, doctorsError: null });
      try {
        const queryParams = {};
        if (isFiltered) {
          queryParams.specialization = String(specialization).trim().slice(0, 100);
        }

        // 1. Primary Public Landing Page Doctors API (no login, no token, public safe)
        // Replaces /doctors which required Admin token and returned 403
        let rawDocs = [];
        try {
          const res = await axiosInstance.get('/patient-appointments/landing-doctors', {
            params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
            skipAuth: true,
            headers: { Authorization: '' },
            timeout: 8000,
          });
          rawDocs = res.data?.data || res.data || [];
        } catch (landingErr) {
          // If landing-doctors returned 404 (e.g. legacy backend deployment), fallback to /doctors
          if (landingErr.response?.status === 404) {
            const token = typeof window !== 'undefined' ? sessionStorage.getItem('authToken') : null;
            const res = await axiosInstance.get('/doctors', {
              params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
              skipAuth: !token,
              timeout: 8000,
            });
            rawDocs = res.data?.data || res.data || [];
          } else {
            throw landingErr;
          }
        }

        if (Array.isArray(rawDocs) && rawDocs.length > 0) {
          const formatted = rawDocs.map((doc, idx) => normalizeLandingDoctor(doc, idx));
          const activeDocs = formatted.filter((d) => d.isActive !== false);
          const finalDocs = activeDocs.length > 0 ? activeDocs : formatted;

          // Dynamically extract unique active Specializations from real live doctors
          const dynamicSpecs = [...new Set(finalDocs.map((d) => d.specialization).filter(Boolean))].sort((a, b) => a.localeCompare(b));

          set((prev) => ({
            doctors: isFiltered ? prev.doctors : finalDocs,
            specialities: dynamicSpecs.length > 0 ? dynamicSpecs : prev.specialities,
            isLoadingDoctors: false,
            hasFetchedDoctors: !isFiltered ? true : prev.hasFetchedDoctors,
            inFlightDoctorPromise: null,
          }));

          if (!isFiltered) {
            try {
              sessionStorage.setItem('hms_db_doctors_cache', JSON.stringify(finalDocs));
            } catch (_) { }
          }

          return finalDocs;
        } else {
          set({ isLoadingDoctors: false, hasFetchedDoctors: true, inFlightDoctorPromise: null });
          return get().doctors;
        }
      } catch (err) {
        console.warn('LandingStore: GET /patient-appointments/landing-doctors note:', err.message);
        set({
          doctorsError: err.message || 'Unable to connect to hospital database.',
          isLoadingDoctors: false,
          inFlightDoctorPromise: null,
        });
        return get().doctors;
      }
    })();

    if (!isFiltered) {
      set({ inFlightDoctorPromise: promise });
    }
    return promise;
  },

  /**
   * 2. Fetch Specialities ONCE with in-flight deduplication.
   * Auto-derives from live doctors if /doctors/specializations is restricted to Admin.
   */
  fetchSpecialities: async (force = false) => {
    const state = get();
    if (!force && state.hasFetchedSpecialities && state.specialities.length > 0) {
      return state.specialities;
    }

    if (state.inFlightSpecPromise) {
      return state.inFlightSpecPromise;
    }

    const promise = (async () => {
      set({ isLoadingSpecialities: true, specialitiesError: null });
      try {
        const token = typeof window !== 'undefined' ? sessionStorage.getItem('authToken') : null;
        let rawSpecs = [];

        try {
          const res = await axiosInstance.get('/doctors/specializations', {
            skipAuth: !token,
            timeout: 6000,
          });
          rawSpecs = res.data?.data || res.data || [];
        } catch (specErr) {
          // If 403 Forbidden (requires Admin token) or 401, derive dynamically from live doctors list
          const currentDocs = get().doctors;
          if (Array.isArray(currentDocs) && currentDocs.length > 0) {
            rawSpecs = currentDocs.map((d) => d.specialization || d.specialty).filter(Boolean);
          } else {
            throw specErr;
          }
        }

        if (Array.isArray(rawSpecs) && rawSpecs.length > 0) {
          const specs = rawSpecs
            .map((s) => (typeof s === 'string' ? s.trim() : (s?.specialization || s?.name || s?.specialty || '').trim()))
            .filter(Boolean);
          const uniqueSorted = [...new Set(specs)].sort((a, b) => a.localeCompare(b));

          if (uniqueSorted.length > 0) {
            set({
              specialities: uniqueSorted,
              isLoadingSpecialities: false,
              hasFetchedSpecialities: true,
              inFlightSpecPromise: null,
            });
            return uniqueSorted;
          }
        }

        set({ isLoadingSpecialities: false, hasFetchedSpecialities: true, inFlightSpecPromise: null });
        return get().specialities;
      } catch (err) {
        console.warn('LandingStore: fetchSpecialities note:', err.message);
        set({
          specialitiesError: err.message,
          isLoadingSpecialities: false,
          inFlightSpecPromise: null,
        });
        return get().specialities;
      }
    })();

    set({ inFlightSpecPromise: promise });
    return promise;
  },

  /**
   * 3. ZERO-NETWORK client-side filtering by Department/Specialization.
   * Completely eliminates unneeded HTTP calls when user toggles dropdowns.
   */
  getDoctorsBySpeciality: (spec) => {
    const all = get().doctors;
    if (!spec || spec === 'All') return all;

    const clean = String(spec).toLowerCase().trim();
    const filtered = all.filter((d) => {
      const s = String(d.specialty || d.specialization || d.department || '').toLowerCase().trim();
      return s === clean || s.includes(clean) || clean.includes(s);
    });

    return filtered.length > 0 ? filtered : all;
  },
}));

export default useLandingStore;

