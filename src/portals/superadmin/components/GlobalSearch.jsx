import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, Users, Stethoscope, Pill, BedDouble, CalendarClock, CornerDownLeft } from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';

const MAX_PER_GROUP = 5;

// Case-insensitive text match, plus digit-only match so "98450 91823" finds "+919845091823".
const matches = (query, fields) => {
  const q = query.toLowerCase();
  const qDigits = query.replace(/\D/g, '');
  return fields.some((f) => {
    if (f === undefined || f === null || f === '') return false;
    const s = String(f);
    if (s.toLowerCase().includes(q)) return true;
    return qDigits.length >= 3 && s.replace(/\D/g, '').includes(qDigits);
  });
};

const pharmacistName = (p) =>
  p.name || p.fullName || `${p.FirstName || p.firstName || ''} ${p.LastName || p.lastName || ''}`.trim() || p.Username || p.username;

export const GlobalSearch = () => {
  const {
    searchQuery,
    setSearchQuery,
    patients,
    doctors,
    pharmacists,
    wardBeds,
    appointments,
    setActiveModule,
    setSelectedPatientForDetail,
    setSelectedDoctorForDetail,
    setSelectedPharmacistForDetail,
  } = useHMS();

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const query = searchQuery.trim();

  const groups = useMemo(() => {
    if (!query) return [];

    const all = [
      {
        key: 'patients',
        label: 'Patients',
        Icon: Users,
        items: (patients || [])
          .filter((p) => matches(query, [p.name, p.mrn, p.phone, p.email, p.relative?.name, p.relative?.phone, p.department, p.assignedDoctorName, p.wardBed]))
          .map((p) => ({
            id: `pat-${p.id}`,
            title: p.name,
            subtitle: [p.mrn, p.phone, p.status].filter(Boolean).join(' · '),
            onSelect: () => setSelectedPatientForDetail(p),
          })),
      },
      {
        key: 'doctors',
        label: 'Doctors',
        Icon: Stethoscope,
        items: (doctors || [])
          .filter((d) => matches(query, [d.name, d.specialty, d.qualification, d.phone, d.email, d.doctorCode]))
          .map((d) => ({
            id: `doc-${d.id}`,
            title: d.name,
            subtitle: [d.doctorCode, d.specialty, d.phone].filter(Boolean).join(' · '),
            onSelect: () => setSelectedDoctorForDetail(d),
          })),
      },
      {
        key: 'pharmacy',
        label: 'Pharmacists',
        Icon: Pill,
        items: (pharmacists || [])
          .filter((p) =>
            matches(query, [pharmacistName(p), p.Username || p.username, p.Email || p.email, p.Phone || p.phone, p.PharmacistId || p.pharmacistId || p.id])
          )
          .map((p) => ({
            id: `phm-${p.PharmacistId || p.pharmacistId || p.id || p.UserId}`,
            title: pharmacistName(p),
            subtitle: [p.Username || p.username, p.Email || p.email, p.Phone || p.phone].filter(Boolean).join(' · '),
            onSelect: () => setSelectedPharmacistForDetail(p),
          })),
      },
      {
        key: 'beds',
        label: 'Beds & Wards',
        Icon: BedDouble,
        items: (wardBeds || [])
          .filter((b) => matches(query, [b.bedNumber, b.ward, b.patientName, b.status]))
          .map((b) => ({
            id: `bed-${b.id}`,
            title: `${b.ward} · ${b.bedNumber}`,
            subtitle: [b.status, b.patientName].filter(Boolean).join(' · '),
            onSelect: () => setActiveModule('beds'),
          })),
      },
      {
        key: 'appointments',
        label: 'Appointments',
        Icon: CalendarClock,
        items: (appointments || [])
          .filter((a) => matches(query, [a.patientName, a.doctorName, a.tokenNumber, a.id, a.department, a.reason]))
          .map((a) => ({
            id: `apt-${a.id}`,
            title: `${a.patientName || 'Patient'} → ${a.doctorName || 'Doctor'}`,
            subtitle: [a.tokenNumber && `Token ${a.tokenNumber}`, a.department, a.status].filter(Boolean).join(' · '),
            onSelect: () => setActiveModule('appointments'),
          })),
      },
    ];

    return all
      .filter((g) => g.items.length > 0)
      .map((g) => ({ ...g, total: g.items.length, items: g.items.slice(0, MAX_PER_GROUP) }));
  }, [query, patients, doctors, pharmacists, wardBeds, appointments, setActiveModule, setSelectedPatientForDetail, setSelectedDoctorForDetail, setSelectedPharmacistForDetail]);

  const flatItems = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  useEffect(() => setActiveIndex(0), [query]);

  // Close on outside click
  useEffect(() => {
    const onMouseDown = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  // Ctrl/Cmd + K focuses the search
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const selectItem = (item) => {
    item.onSelect();
    setSearchQuery('');
    setOpen(false);
    inputRef.current?.blur();
  };

  // Keep the query so the module's table opens pre-filtered (patients/doctors share this query)
  const viewAll = (moduleKey) => {
    setActiveModule(moduleKey);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!flatItems.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (i + 1) % flatItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + flatItems.length) % flatItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      selectItem(flatItems[activeIndex]);
    }
  };

  let runningIndex = -1;

  return (
    <div ref={wrapperRef} className="relative flex-1 min-w-0 max-w-md">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={open && Boolean(query)}
        aria-controls="global-search-results"
        aria-autocomplete="list"
        value={searchQuery}
        onChange={(e) => {
          setSearchQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Search patients, doctors, beds..."
        className="w-full pl-9 pr-12 sm:pr-16 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 transition-all truncate"
      />
      {searchQuery ? (
        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      ) : (
        <kbd className="hidden md:inline absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 border border-slate-200 rounded px-1 bg-white pointer-events-none">
          Ctrl K
        </kbd>
      )}

      {open && query && (
        <div
          id="global-search-results"
          role="listbox"
          className="absolute left-0 w-[calc(100vw-2rem)] sm:w-[420px] max-w-sm sm:max-w-md mt-2 max-h-[70vh] overflow-y-auto bg-white rounded-xl shadow-xl border border-slate-200 z-50 py-1.5"
        >
          {groups.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-xs font-semibold text-slate-700">No results for "{query}"</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Try a name, MRN, phone number, or bed number.</p>
            </div>
          ) : (
            groups.map((g) => (
              <div key={g.key} className="py-1">
                <div className="flex items-center justify-between px-3 py-1">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <g.Icon className="w-3 h-3" />
                    {g.label}
                    <span className="font-mono text-slate-400">({g.total})</span>
                  </span>
                  {g.total > MAX_PER_GROUP && (
                    <button
                      type="button"
                      onClick={() => viewAll(g.key)}
                      className="text-[10px] font-semibold text-teal-700 hover:underline"
                    >
                      View all
                    </button>
                  )}
                </div>
                {g.items.map((item) => {
                  runningIndex += 1;
                  const index = runningIndex;
                  const active = index === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectItem(item)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-left transition-colors ${
                        active ? 'bg-teal-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">{item.title}</div>
                        {item.subtitle && <div className="text-[11px] text-slate-500 truncate">{item.subtitle}</div>}
                      </div>
                      {active && <CornerDownLeft className="w-3.5 h-3.5 text-teal-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
