import React, { useState } from 'react';
import {
  UserCheck,
  Search,
  RefreshCw,
  Phone,
  Mail,
  Award,
  Clock,
  Shield,
  Eye,
  AlertCircle,
  Building,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export const AdminPharmacistsView = () => {
  const {
    pharmacists,
    loadingPharmacists,
    pharmacistsError,
    pharmacistsStatus,
    fetchPharmacists,
    setSelectedPharmacist,
  } = useAdmin();
  const [searchQuery, setSearchQuery] = useState(''); // local: each page searches on its own

  const [selectedShift, setSelectedShift] = useState('All');
  // 404 = the backend hasn't shipped GET /admin-profile/pharmacists yet: show "pending", not an error
  const apiPending = pharmacistsStatus === 404;

  const filteredPharmacists = pharmacists.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    const name = (p.name || p.PharmacistName || '').toLowerCase();
    const username = (p.username || '').toLowerCase();
    const license = (p.licenseNumber || '').toLowerCase();
    const dept = (p.department || '').toLowerCase();

    const matchesSearch =
      !q ||
      name.includes(q) ||
      username.includes(q) ||
      license.includes(q) ||
      dept.includes(q);

    const matchesShift =
      selectedShift === 'All' ||
      (p.shift && p.shift.toLowerCase().includes(selectedShift.toLowerCase()));

    return matchesSearch && matchesShift;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Hospital Pharmacists Roster</h1>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
              {apiPending ? 'API integration pending' : `${pharmacists.length} Registered · GET /admin-profile/pharmacists`}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Licensed dispensing pharmacists, statutory pharmacy council registrations, and counter duty rotations.
          </p>
        </div>

        <button
          onClick={fetchPharmacists}
          disabled={loadingPharmacists}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-white border border-indigo-300 hover:bg-indigo-50 rounded-lg transition-colors shadow-2xs self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingPharmacists ? 'animate-spin' : ''}`} />
          <span>Refresh API</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by pharmacist name, @username, or license..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <select
              value={selectedShift}
              onChange={(e) => setSelectedShift(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            >
              <option value="All">All Shifts</option>
              <option value="Morning">Morning Shifts</option>
              <option value="Evening">Evening Shifts</option>
              <option value="Night">Night Shifts</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content Rendering */}
      {loadingPharmacists ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-3 border-indigo-600 border-t-transparent mb-3"></div>
          <h3 className="text-sm font-bold text-slate-800">Loading Pharmacist Records...</h3>
          <p className="text-xs text-slate-500 mt-1">Connecting to GET /admin-profile/pharmacists</p>
        </div>
      ) : apiPending ? (
        <div className="bg-white rounded-xl border border-amber-200 p-10 text-center shadow-2xs">
          <Clock className="w-8 h-8 mx-auto text-amber-500 mb-2" />
          <h3 className="text-sm font-bold text-slate-900">Pharmacist Records: API Integration Pending</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            This section will show the pharmacist roster as soon as the backend makes the pharmacist list available.
          </p>
        </div>
      ) : pharmacistsError ? (
        <div className="bg-white rounded-xl border border-rose-200 p-8 text-center shadow-2xs">
          <AlertCircle className="w-8 h-8 mx-auto text-rose-500 mb-2" />
          <h3 className="text-sm font-bold text-slate-900">Failed to Load Pharmacists</h3>
          <p className="text-xs text-rose-600 mt-1 max-w-md mx-auto">{pharmacistsError}</p>
        </div>
      ) : filteredPharmacists.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
          <UserCheck className="w-8 h-8 mx-auto text-slate-300 mb-2" />
          <h3 className="text-sm font-bold text-slate-800">No Pharmacists Found</h3>
          <p className="text-xs text-slate-500 mt-1">
            {searchQuery
              ? `No pharmacists match "${searchQuery}".`
              : 'There are currently no pharmacists assigned to this roster.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPharmacists.map((phr, idx) => {
            const name = phr.name || phr.PharmacistName || `Pharmacist #${idx + 1}`;
            const license = phr.licenseNumber || 'Not specified';
            const qualification = phr.qualification || 'Not specified';
            const shift = phr.shift || 'Not specified';
            const counter = phr.assignedCounter || 'Not specified';
            const id = phr.pharmacistId || phr.id || `PHR-${idx + 1}`;

            return (
              <div
                key={phr.pharmacistId || phr.id || idx}
                onClick={() => setSelectedPharmacist(phr)}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs hover:border-indigo-300 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0 border border-indigo-200">
                        Rx
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 truncate">{name}</h4>
                        <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                          ID: #{id} {phr.username && `· @${phr.username}`}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 shrink-0">
                      On Duty
                    </span>
                  </div>

                  <div className="mt-3 inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                    {qualification}
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <Shield className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-mono text-[11px]">{license}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-[11px]">{shift}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{counter}</span>
                    </div>
                    {phr.phone && (
                      <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{phr.phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-2.5 border-t border-slate-100 flex justify-end">
                  <span className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 flex items-center gap-1">
                    Pharmacist Profile →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminPharmacistsView;
