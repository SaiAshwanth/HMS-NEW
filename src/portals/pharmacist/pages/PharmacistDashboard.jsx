import { useReduxPageState } from '../../../redux/moduleState.js';
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Pill,
  Clock,
  Phone,
  User,
  Shield,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Lock,
  Hospital,
  Package,
  FileText,
  Activity,
  Edit2,
  Save,
  X
} from 'lucide-react';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import {
  getUserDisplayName,
  formatRoleLabel,
  getUserInitials,
  getUserEmail
} from '../../../utils/format.jsx';
import {
  pharmacistService,
  extractPharmacistApiError
} from '../../../services/pharmacistService.js';

const PharmacistDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Profile API state
  const [profile, setProfile] = useReduxPageState('pharmacist', 'PharmacistDashboard.profile', null);
  const [loading, setLoading] = useReduxPageState('pharmacist', 'PharmacistDashboard.loading', true);
  const [error, setError] = useReduxPageState('pharmacist', 'PharmacistDashboard.error', null);

  // Edit Profile State
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({ firstName: '', lastName: '', phone: '', email: '' });
  const [editErrors, setEditErrors] = useState({});
  const [updateMsg, setUpdateMsg] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await pharmacistService.getMyProfile();
      setProfile(data.profile);
    } catch (err) {
      const parsed = extractPharmacistApiError(err, 'Failed to retrieve pharmacist profile.');
      setError(parsed);
    } finally {
      setLoading(false);
    }
  }, []);

  const startEditing = () => {
    if (!profile) return;
    setEditForm({
      firstName: profile.FirstName || profile.firstName || '',
      lastName: profile.LastName || profile.lastName || '',
      phone: profile.Phone || profile.phone || '',
      email: profile.Email || profile.email || user?.email || '',
    });
    setEditErrors({});
    setUpdateMsg(null);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditErrors({});
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setEditErrors({});
    setUpdateMsg(null);

    const clientErrors = {};
    if (!editForm.firstName.trim()) clientErrors.firstName = 'First name is required (max 75 characters)';
    if (!editForm.phone.trim()) clientErrors.phone = 'Contact phone number is required';
    if (!editForm.email.trim()) clientErrors.email = 'Valid email address is required';

    if (Object.keys(clientErrors).length > 0) {
      setEditErrors(clientErrors);
      return;
    }

    setIsSaving(true);
    try {
      await pharmacistService.updateMyProfile({
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim() || '',
        phone: editForm.phone.trim(),
        email: editForm.email.trim(),
      });
      setUpdateMsg({ type: 'success', text: 'Pharmacist profile updated successfully!' });
      setIsEditing(false);
      await fetchProfile();
    } catch (err) {
      const parsed = extractPharmacistApiError(err, 'Failed to update profile.');
      if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
        setEditErrors(parsed.fieldErrors);
      } else {
        setUpdateMsg({ type: 'error', text: parsed.message });
      }
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const displayName = getUserDisplayName(user);
  const displayRole = formatRoleLabel(user?.role || 'pharmacist');
  const initials = getUserInitials(profile?.FirstName ? `${profile.FirstName} ${profile.LastName || ''}` : displayName);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-900/30">
              <Pill className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-tight text-white">Lunar Hospitals</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  Pharmacy
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Central Dispensary & Formulary Management</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-slate-300 font-mono text-[11px]">
                {profile?.PharmacistId ? `ID: #${profile.PharmacistId}` : 'Pharmacist'}
              </span>
            </div>

            <Link
              to="/"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Back to Home
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 border border-rose-500/30 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-950 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/30">
                <Pill className="w-3 h-3 text-teal-400" />
                Licensed Pharmacist Portal
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Welcome, {profile?.FirstName ? `${profile.FirstName} ${profile.LastName || ''}` : displayName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                Access your duty shifts, view authenticated clinical credentials, and review central hospital dispensary assignments.
              </p>
            </div>

            <button
              onClick={fetchProfile}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 shadow-xs transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Profile</span>
            </button>
          </div>
        </div>

        {/* Profile Card Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pharmacist Profile (Read-Only) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-xs border border-teal-200">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Pharmacist Clinical Profile</h2>
                  <p className="text-[11px] text-slate-500">Live data from CareSphere HIMS API (GET /pharmacist-profile)</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!loading && !error && profile && !isEditing && (
                  <button
                    onClick={startEditing}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                )}
                {isEditing && (
                  <button
                    onClick={cancelEditing}
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                )}
              </div>
            </div>

            {/* Profile Loading State */}
            {loading && (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-500">
                <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs font-medium animate-pulse">Loading pharmacist clinical profile...</p>
              </div>
            )}

            {/* Success or Error Feedback */}
            {updateMsg && (
              <div
                className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
                  updateMsg.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {updateMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{updateMsg.text}</span>
              </div>
            )}

            {/* Profile Error State */}
            {!loading && error && (
              <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-900 space-y-3">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-xs font-bold">
                      {error.status === 404
                        ? 'Pharmacist Profile Not Configured (HTTP 404)'
                        : `Profile Retrieval Error (${error.status || '500'})`}
                    </h3>
                    <p className="text-xs text-rose-800">
                      {error.status === 404
                        ? 'Your user login account is active, but your clinical pharmacist profile has not been initialized in the backend database yet. Please contact Lunar Hospital Super Admin to configure your pharmacist profile.'
                        : error.message}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    onClick={fetchProfile}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-800 bg-rose-100 hover:bg-rose-200 border border-rose-300 rounded-lg transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Try Again</span>
                  </button>
                </div>
              </div>
            )}

            {/* Edit Form State */}
            {!loading && !error && profile && isEditing && (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      First Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={editForm.firstName}
                      onChange={(e) => setEditForm((f) => ({ ...f, firstName: e.target.value }))}
                      className={`w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none focus:ring-2 ${
                        editErrors.firstName ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-teal-500/30'
                      }`}
                      placeholder="e.g. Asha"
                      maxLength={75}
                    />
                    {editErrors.firstName && (
                      <p className="text-[11px] text-rose-600 mt-1">{editErrors.firstName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={editForm.lastName}
                      onChange={(e) => setEditForm((f) => ({ ...f, lastName: e.target.value }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                      placeholder="e.g. Rao"
                      maxLength={75}
                    />
                    {editErrors.lastName && (
                      <p className="text-[11px] text-rose-600 mt-1">{editErrors.lastName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={editForm.phone}
                      onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                      className={`w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none focus:ring-2 ${
                        editErrors.phone ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-teal-500/30'
                      }`}
                      placeholder="e.g. 9876543210"
                      maxLength={20}
                    />
                    {editErrors.phone && (
                      <p className="text-[11px] text-rose-600 mt-1">{editErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Official Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                      className={`w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none focus:ring-2 ${
                        editErrors.email ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-teal-500/30'
                      }`}
                      placeholder="e.g. asha.rao@test.com"
                      maxLength={150}
                    />
                    {editErrors.email && (
                      <p className="text-[11px] text-rose-600 mt-1">{editErrors.email}</p>
                    )}
                  </div>
                </div>

                {/* Read-Only Info in Edit Mode */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-700">Assigned Shift Schedule:</span>
                    <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {profile.ShiftStartTime && profile.ShiftEndTime
                        ? `${profile.ShiftStartTime} – ${profile.ShiftEndTime} IST`
                        : 'Standard Hospital Shift'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Shift timings are assigned centrally by Super Administration and cannot be changed through the self-service portal.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={cancelEditing}
                    disabled={isSaving}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Saving Changes…' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Profile Loaded Read-Only State */}
            {!loading && !error && profile && !isEditing && (
              <div className="space-y-6">
                {/* Identity Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
                      {initials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">
                          {profile.FirstName} {profile.LastName || ''}
                        </h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                          {profile.IsActive !== false ? 'Active Dispensary' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {profile.Email || user?.email || getUserEmail(user) || 'Registered Pharmacist'} · Lunar Central Pharmacy
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-1.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-xs font-mono font-bold text-teal-800">
                      <span>Pharmacist ID:</span>
                      <span className="text-teal-900">#{profile.PharmacistId}</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-mono font-semibold text-slate-700">
                      <span>User ID:</span>
                      <span className="text-slate-900">#{profile.UserId}</span>
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-teal-600" />
                      Contact Phone
                    </span>
                    <p className="text-sm font-bold text-slate-900 font-mono">
                      {profile.Phone || 'Not Registered'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-teal-600" />
                      Assigned Shift Timings (24-Hour)
                    </span>
                    <p className="text-sm font-bold text-slate-900 font-mono">
                      {profile.ShiftStartTime && profile.ShiftEndTime
                        ? `${profile.ShiftStartTime} – ${profile.ShiftEndTime} IST`
                        : 'Standard Hospital Shift'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-teal-600" />
                      System Username
                    </span>
                    <p className="text-sm font-bold text-slate-900 font-mono">
                      @{user?.username || user?.Username || 'pharmacist'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-teal-600" />
                      Role Authorization
                    </span>
                    <p className="text-sm font-bold text-slate-900">
                      Certified Clinical Pharmacist
                    </p>
                  </div>
                </div>

                {/* Read-Only Notice */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-xs text-slate-600">
                  <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>
                    <strong>Note:</strong> Pharmacist name, phone number, and email can be updated directly via PUT /pharmacist-profile. Shift schedules are assigned and modified exclusively by Super Administration.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Operations Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-teal-600" />
                Pharmacy Operations
              </h3>

              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-xs">
                    <div className="w-7 h-7 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                      <Package className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800 block">Formulary Inventory</span>
                      <span className="text-[11px] text-slate-500">Central Medical Supplies</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Online
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-xs">
                    <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                      <FileText className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800 block">Prescription Queue</span>
                      <span className="text-[11px] text-slate-500">OPD / Inpatient Dispensing</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                    Active
                  </span>
                </div>
              </div>
            </div>

            {/* Hospital Department Info */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-3 text-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Hospital className="w-3.5 h-3.5 text-teal-600" />
                Dispensary Guidelines
              </h3>
              <p className="text-slate-600 leading-relaxed text-[11px]">
                Always cross-reference drug batch numbers and expiry stamps before dispensing prescription orders. Schedule H and X medicines require verified physician signature clearance.
              </p>
              <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-mono">
                Lunar Health Systems · Pharmacy v2.4
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PharmacistDashboard;
