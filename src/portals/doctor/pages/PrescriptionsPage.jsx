import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../stores/useDoctorStore';
import { PrescriptionPreviewModal } from '../components/prescriptions/PrescriptionPreviewModal';
import { PrescriptionFormModal } from '../components/prescriptions/PrescriptionFormModal';
import {
  Pill,
  Search,
  Plus,
  Printer,
  FileText,
  Calendar,
  User,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  RotateCcw,
  Edit3,
  Trash2,
  Eye,
  Filter,
  LayoutGrid,
  List,
  AlertCircle,
  Activity,
  Heart,
  ChevronRight,
  Phone,
  ShieldCheck,
} from 'lucide-react';

export const PrescriptionsPage = () => {
  const { prescriptions, createPrescription, updatePrescription, deletePrescription, addToast } = useDoctorStore();

  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'
  const [selectedRxForPreview, setSelectedRxForPreview] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingRx, setEditingRx] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Filter Categories
  const filterCategories = [
    { id: 'All', label: 'All Records', count: prescriptions.length },
    { id: 'Active', label: 'Active Courses', count: prescriptions.filter((r) => r.status === 'Active' || !r.status).length },
    { id: 'Refill Due', label: 'Refill Due', count: prescriptions.filter((r) => r.status === 'Refill Due').length },
    { id: 'Cardiology', label: 'Cardiology', count: prescriptions.filter((r) => r.category === 'Cardiology' || r.speciality?.includes('Cardiology')).length },
    { id: 'Endocrine & Diabetes', label: 'Endocrine & Diabetes', count: prescriptions.filter((r) => r.category === 'Endocrine & Diabetes' || r.diagnosis?.includes('Diabetes')).length },
    { id: 'General Medicine', label: 'General Medicine', count: prescriptions.filter((r) => r.category === 'General Medicine').length },
  ];

  // KPI Metrics Calculation
  const stats = useMemo(() => {
    const total = prescriptions.length;
    const active = prescriptions.filter((r) => r.status === 'Active' || !r.status).length;
    const refillDue = prescriptions.filter((r) => r.status === 'Refill Due').length;
    const todayStr = new Date().toISOString().split('T')[0];
    const todayCount = prescriptions.filter((r) => r.date === todayStr).length;
    const totalMeds = prescriptions.reduce((acc, curr) => acc + (curr.medicines?.length || 0), 0);

    return { total, active, refillDue, todayCount, totalMeds };
  }, [prescriptions]);

  // Filtered List
  const filteredPrescriptions = useMemo(() => {
    return prescriptions.filter((rx) => {
      // 1. Category / Status filter
      if (selectedFilter === 'Active') {
        if (rx.status !== 'Active' && rx.status !== undefined) return false;
      } else if (selectedFilter === 'Refill Due') {
        if (rx.status !== 'Refill Due') return false;
      } else if (selectedFilter === 'Cardiology') {
        if (rx.category !== 'Cardiology' && !rx.speciality?.toLowerCase().includes('cardio')) return false;
      } else if (selectedFilter === 'Endocrine & Diabetes') {
        if (rx.category !== 'Endocrine & Diabetes' && !rx.diagnosis?.toLowerCase().includes('diabetes')) return false;
      } else if (selectedFilter === 'General Medicine') {
        if (rx.category !== 'General Medicine') return false;
      }

      // 2. Search query
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        rx.patientName?.toLowerCase().includes(q) ||
        rx.uhid?.toLowerCase().includes(q) ||
        rx.rxNumber?.toLowerCase().includes(q) ||
        rx.diagnosis?.toLowerCase().includes(q) ||
        rx.medicines?.some((m) => m.drugName?.toLowerCase().includes(q))
      );
    });
  }, [prescriptions, selectedFilter, search]);

  // 1-Click Refill Duplication
  const handleDuplicateRefill = (rx) => {
    const todayStr = new Date().toISOString().split('T')[0];
    createPrescription({
      patientId: rx.patientId,
      patientName: rx.patientName,
      uhid: rx.uhid,
      age: rx.age,
      gender: rx.gender,
      phone: rx.phone,
      category: rx.category || 'General Medicine',
      status: 'Active',
      diagnosis: `${rx.diagnosis.replace(' (Refill Renewal)', '')} (Refill Renewal)`,
      medicines: rx.medicines.map((m) => ({ ...m })),
      generalAdvice: rx.generalAdvice || 'Continue maintenance therapy. Maintain regular BP and sugar logs.',
      investigations: rx.investigations || '',
      followUpDate: '30 Days',
    });
    addToast(`Prescription refill re-ordered successfully for ${rx.patientName}.`, 'success');
  };

  // Delete Prescription
  const handleDeleteConfirm = (id) => {
    deletePrescription(id);
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-800 shadow-2xs">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Prescription Management
                </h1>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                  {prescriptions.length} Records
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Electronic clinical prescriptions with verified formulary dosage, digital signing, and institutional print letterheads
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Prescription</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Prescriptions */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <Pill className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Total Issued
            </span>
            <div className="text-2xl font-black text-slate-900 leading-none mt-1">
              {stats.total}
            </div>
            <span className="text-[10px] text-teal-700 font-medium">
              {stats.totalMeds} total prescribed items
            </span>
          </div>
        </div>

        {/* Active Regimens */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Active Courses
            </span>
            <div className="text-2xl font-black text-slate-900 leading-none mt-1">
              {stats.active}
            </div>
            <span className="text-[10px] text-emerald-700 font-medium">
              Ongoing therapy regimens
            </span>
          </div>
        </div>

        {/* Refill Due */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Refill Due
            </span>
            <div className="text-2xl font-black text-amber-700 leading-none mt-1">
              {stats.refillDue}
            </div>
            <span className="text-[10px] text-amber-700 font-medium">
              Require review / renewal
            </span>
          </div>
        </div>

        {/* Today's Dispensation */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Today's Orders
            </span>
            <div className="text-2xl font-black text-slate-900 leading-none mt-1">
              {stats.todayCount}
            </div>
            <span className="text-[10px] text-indigo-700 font-medium">
              Dispensed today
            </span>
          </div>
        </div>
      </div>

      {/* Search Bar & Filter Controls */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by patient name, UHID, Rx #, diagnosis, drug name..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-2xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700 transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-1.5 self-end md:self-center bg-slate-100 p-1 rounded-2xl border border-slate-200/80">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-teal-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid View</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-teal-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Clinical Table</span>
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          {filterCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedFilter(cat.id)}
              className={`px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedFilter === cat.id
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/70'
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedFilter === cat.id
                    ? 'bg-teal-900/40 text-teal-100'
                    : 'bg-slate-200/80 text-slate-600'
                }`}
              >
                {cat.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      {filteredPrescriptions.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-xs space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-slate-50 border border-slate-200 mx-auto flex items-center justify-center text-slate-400">
            <Pill className="w-8 h-8" />
          </div>
          <h3 className="text-base font-extrabold text-slate-800">
            No Prescriptions Found
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {search
              ? `No prescriptions match "${search}". Try adjusting your search query or filter.`
              : 'There are currently no prescriptions matching this category.'}
          </p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedFilter('All');
            }}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Prescriptions Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPrescriptions.map((rx) => {
            const isRefill = rx.status === 'Refill Due';
            const isCompleted = rx.status === 'Completed';

            return (
              <motion.div
                key={rx.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-3xl p-5 border border-slate-200 hover:border-teal-400 hover:shadow-lg transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between pb-3.5 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-mono font-black text-teal-900 bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200">
                          {rx.rxNumber}
                        </span>
                        {rx.category && (
                          <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">
                            {rx.category}
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isRefill
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : isCompleted
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {rx.status || 'Active'}
                        </span>
                      </div>

                      <h3 className="font-black text-base text-slate-900 mt-2">
                        {rx.patientName}
                      </h3>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span className="font-mono font-bold text-slate-600">{rx.uhid}</span>
                        {rx.age && (
                          <>
                            <span>•</span>
                            <span>{rx.age} Y / {rx.gender}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono justify-end">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {rx.date}
                      </span>
                      {rx.phone && (
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono justify-end mt-1">
                          <Phone className="w-2.5 h-2.5" />
                          {rx.phone}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Diagnosis */}
                  <div className="my-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Clinical Indication / Diagnosis
                    </span>
                    <p className="text-xs font-bold text-slate-800 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 line-clamp-2">
                      {rx.diagnosis}
                    </p>
                  </div>

                  {/* Prescribed Medicines Box */}
                  <div className="space-y-1.5 mb-3">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <span>Prescribed Drugs ({rx.medicines?.length || 0})</span>
                      <span className="text-teal-700 font-mono font-semibold">Formulary Verified</span>
                    </div>

                    <div className="space-y-1.5">
                      {rx.medicines?.slice(0, 3).map((m, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 bg-slate-50/90 rounded-2xl border border-slate-100 flex items-center justify-between text-xs hover:bg-teal-50/40 transition-colors"
                        >
                          <div className="min-w-0 pr-2">
                            <span className="font-extrabold text-slate-900 block truncate">
                              {m.drugName}
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium">
                              {m.instructions || m.timing || 'After food'}
                            </span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-[10px] font-mono font-bold text-teal-800 bg-white px-2 py-0.5 rounded-md border border-slate-200 inline-block">
                              {m.dosage}
                            </span>
                            <span className="text-[10px] text-slate-500 block font-mono mt-0.5">
                              {m.frequency}
                            </span>
                          </div>
                        </div>
                      ))}

                      {rx.medicines?.length > 3 && (
                        <p className="text-[11px] text-slate-400 text-center font-bold py-1 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                          +{rx.medicines.length - 3} more prescribed medications
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Instructions & Follow-up */}
                  <div className="p-2.5 bg-teal-50/40 rounded-2xl border border-teal-100/70 text-[11px] text-slate-700 space-y-1 mb-2">
                    {rx.generalAdvice && (
                      <p className="line-clamp-1">
                        <strong className="text-teal-900">Advice:</strong> {rx.generalAdvice}
                      </p>
                    )}
                    {rx.followUpDate && (
                      <p className="flex items-center gap-1 font-bold text-teal-950">
                        <Clock className="w-3 h-3 text-teal-700" />
                        <span>Review: {rx.followUpDate}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-2">
                  <div className="flex items-center gap-1">
                    {/* Quick Refill */}
                    <button
                      onClick={() => handleDuplicateRefill(rx)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                      title="Duplicate prescription for follow-up refill"
                    >
                      <RotateCcw className="w-3 h-3 text-slate-600" />
                      <span>Refill</span>
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => setEditingRx(rx)}
                      className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-800 rounded-xl transition-colors cursor-pointer"
                      title="Edit Prescription"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => setDeleteConfirmId(rx.id)}
                      className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-colors cursor-pointer"
                      title="Delete Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* View & Print */}
                  <button
                    onClick={() => setSelectedRxForPreview(rx)}
                    className="px-3.5 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>View & Print</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        /* Clinical Table View */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px] font-mono">
                  <th className="py-3.5 px-4 font-bold">Rx # & Date</th>
                  <th className="py-3.5 px-4 font-bold">Patient Details</th>
                  <th className="py-3.5 px-4 font-bold">Diagnosis / Indication</th>
                  <th className="py-3.5 px-4 font-bold">Prescribed Drugs</th>
                  <th className="py-3.5 px-4 font-bold">Follow-Up</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredPrescriptions.map((rx) => {
                  const isRefill = rx.status === 'Refill Due';
                  const isCompleted = rx.status === 'Completed';

                  return (
                    <tr
                      key={rx.id}
                      className="hover:bg-teal-50/30 transition-colors group"
                    >
                      {/* Rx Ref & Date */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-black text-teal-900 bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-200 block w-fit">
                          {rx.rxNumber}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                          {rx.date}
                        </span>
                      </td>

                      {/* Patient Details */}
                      <td className="py-3.5 px-4">
                        <div className="font-black text-slate-900 text-xs">
                          {rx.patientName}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono mt-0.5">
                          <span>{rx.uhid}</span>
                          {rx.age && (
                            <>
                              <span>•</span>
                              <span>{rx.age}Y/{rx.gender?.[0]}</span>
                            </>
                          )}
                        </div>
                      </td>

                      {/* Diagnosis */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="font-bold text-slate-800 line-clamp-1">
                          {rx.diagnosis}
                        </p>
                        <span className="text-[10px] text-slate-400">
                          {rx.category || 'General Medicine'}
                        </span>
                      </td>

                      {/* Medicines */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 flex-wrap max-w-xs">
                          {rx.medicines?.slice(0, 2).map((m, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200/80"
                            >
                              {m.drugName} ({m.dosage})
                            </span>
                          ))}
                          {rx.medicines?.length > 2 && (
                            <span className="text-[10px] text-teal-800 font-bold bg-teal-50 px-1.5 py-0.5 rounded">
                              +{rx.medicines.length - 2} more
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Follow-up */}
                      <td className="py-3.5 px-4 text-slate-600 text-[11px] font-mono">
                        {rx.followUpDate || 'SOS in 15 days'}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isRefill
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : isCompleted
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {rx.status || 'Active'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setSelectedRxForPreview(rx)}
                            className="px-2.5 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                            title="View & Print Official Letterhead"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Print</span>
                          </button>
                          <button
                            onClick={() => handleDuplicateRefill(rx)}
                            className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Quick Refill"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setEditingRx(rx)}
                            className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(rx.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-200 shadow-2xl text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Delete Prescription?
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Are you sure you want to remove this prescription record? This action cannot be undone.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteConfirm(deleteConfirmId)}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Prescription Preview & Print Modal */}
      {selectedRxForPreview && (
        <PrescriptionPreviewModal
          prescription={selectedRxForPreview}
          onClose={() => setSelectedRxForPreview(null)}
        />
      )}

      {/* Prescription Create Modal */}
      {isCreateModalOpen && (
        <PrescriptionFormModal onClose={() => setIsCreateModalOpen(false)} />
      )}

      {/* Prescription Edit Modal */}
      {editingRx && (
        <PrescriptionFormModal
          editPrescription={editingRx}
          onClose={() => setEditingRx(null)}
        />
      )}
    </div>
  );
};
