import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../../stores/useDoctorStore';
import { FORMULARY_MEDICATIONS } from '../../data/medicalDictionary';
import {
  Pill,
  Plus,
  Trash2,
  Check,
  Zap,
  Sparkles,
  Clock,
  Calendar,
  AlertCircle,
  Search,
  Layers,
} from 'lucide-react';

export const RxQuickAdd = ({ medicines = [], onChange, category = 'Cardiology' }) => {
  const { prescriptionOptions, searchMedicines, fetchPresets, prescriptionPresets } = useDoctorStore();

  const [selectedMedId, setSelectedMedId] = useState('');
  const [customDrugName, setCustomDrugName] = useState('');
  const [dosage, setDosage] = useState('20mg');
  const [frequency, setFrequency] = useState('1-0-0 (Morning)');
  const [duration, setDuration] = useState('5 Days');
  const [instructions, setInstructions] = useState('Take after food');
  const [quantity, setQuantity] = useState(5);

  // Autocomplete state
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const medicineInputRef = useRef(null);
  const [medError, setMedError] = useState('');

  // Available options from store or fallback
  const frequencyOptions = prescriptionOptions?.frequencies || [
    '1-0-0 (Morning)',
    '1-0-1 (Twice daily)',
    '1-1-1 (Thrice daily)',
    '0-0-1 (Night)',
    'SOS (As needed)',
    'Stat (Immediate single dose)',
  ];

  const durationOptions = prescriptionOptions?.durations || [
    '3 Days',
    '5 Days',
    '7 Days',
    '14 Days',
    '30 Days',
    '60 Days',
    '90 Days',
    'Continuous',
  ];

  // Quick Clinical Protocol Bundles
  const clinicalProtocols = [
    {
      id: 'dapt',
      title: 'DAPT Protocol',
      drugs: [
        {
          drugName: 'Aspirin (Cardio-protect)',
          dosage: '75mg',
          frequency: '1-0-0 (Morning)',
          duration: '30 Days',
          instructions: 'Take post breakfast with water',
          quantity: 30,
        },
        {
          drugName: 'Clopidogrel Bisulfate',
          dosage: '75mg',
          frequency: '0-1-0 (Afternoon)',
          duration: '30 Days',
          instructions: 'Take post lunch',
          quantity: 30,
        },
      ],
    },
    {
      id: 'statin',
      title: 'High-Intensity Statin',
      drugs: [
        {
          drugName: 'Atorvastatin',
          dosage: '40mg',
          frequency: '0-0-1 (Night)',
          duration: '30 Days',
          instructions: 'Take after dinner',
          quantity: 30,
        },
      ],
    },
    {
      id: 'htn',
      title: 'Antihypertensive Duo',
      drugs: [
        {
          drugName: 'Telmisartan + Amlodipine',
          dosage: '40mg/5mg',
          frequency: '1-0-0 (Morning)',
          duration: '30 Days',
          instructions: 'Check BP regularly at morning',
          quantity: 30,
        },
      ],
    },
  ];

  // Fetch presets for this category from backend
  useEffect(() => {
    if (category) {
      fetchPresets(category);
    }
  }, [category, fetchPresets]);

  const apiPresets = prescriptionPresets[category] || [];

  // Debounced search on customDrugName
  useEffect(() => {
    const q = customDrugName.trim();
    if (!q || q.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await searchMedicines(q, 8);
        setSearchResults(results || []);
        setShowDropdown((results || []).length > 0);
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [customDrugName, searchMedicines]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleApplyProtocol = (protocol) => {
    const existingNames = new Set(medicines.map((m) => m.drugName.toLowerCase()));
    const newItems = protocol.drugs.filter(
      (d) => !existingNames.has(d.drugName.toLowerCase())
    );
    onChange([...medicines, ...newItems]);
  };

  const handleApplyApiPreset = (preset) => {
    const drugsToAdd = Array.isArray(preset.medicines)
      ? preset.medicines
      : Array.isArray(preset.drugs)
      ? preset.drugs
      : [];
    if (drugsToAdd.length === 0) return;

    const existingNames = new Set(medicines.map((m) => m.drugName.toLowerCase()));
    const newItems = drugsToAdd
      .filter((d) => !existingNames.has((d.drugName || d.name || '').toLowerCase()))
      .map((d) => ({
        drugName: d.drugName || d.name || '',
        dosage: d.dosage || '20mg',
        frequency: d.frequency || '1-0-0 (Morning)',
        duration: d.duration || '5 Days',
        instructions: d.instructions || 'After food',
        quantity: d.quantity || 5,
      }));

    onChange([...medicines, ...newItems]);
  };

  const handleSelectFormulary = (e) => {
    const medId = e.target.value;
    setSelectedMedId(medId);
    if (medId) {
      const med = FORMULARY_MEDICATIONS.find((m) => m.id === medId);
      if (med) {
        setCustomDrugName(med.name);
        setDosage(med.commonDosage || '20mg');
        setFrequency(med.defaultFrequency || '1-0-0 (Morning)');
        setDuration(med.defaultDuration || '5 Days');
        setInstructions(med.instructions || 'Take after food');
        setQuantity(5);
        setMedError('');
        setShowDropdown(false);
      }
    }
  };

  const handleSelectSearchResult = (result) => {
    const name = result.drugName || result.name || '';
    setCustomDrugName(name);
    if (result.dosage) setDosage(result.dosage);
    if (result.frequency) setFrequency(result.frequency);
    if (result.duration) setDuration(result.duration);
    if (result.instructions) setInstructions(result.instructions);
    if (result.quantity) setQuantity(Number(result.quantity));
    setMedError('');
    setShowDropdown(false);
  };

  const handleAddMedicine = (e) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
      e.stopPropagation();
    }
    const drug = customDrugName.trim();
    if (!drug) {
      setMedError('Please enter a medicine name or select from the hospital formulary.');
      if (medicineInputRef.current) {
        medicineInputRef.current.focus();
      }
      return;
    }

    setMedError('');

    const newMed = {
      drugName: drug,
      dosage: (dosage || '20mg').trim(),
      frequency: frequency || '1-0-0 (Morning)',
      duration: duration || '5 Days',
      instructions: (instructions || 'Take after food').trim(),
      quantity: Number(quantity) || 5,
    };

    onChange([...medicines, newMed]);
    setSelectedMedId('');
    setCustomDrugName('');
    setDosage('20mg');
    setFrequency('1-0-0 (Morning)');
    setDuration('5 Days');
    setInstructions('Take after food');
    setQuantity(5);
    setShowDropdown(false);
  };

  const handleRemove = (index) => {
    onChange(medicines.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {/* 1. Clinical Protocol Fast-Packs (One-Click Addition) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-teal-700" />
            <span>Fast Protocol Packs & Category Presets</span>
          </span>
          <span className="text-[10px] text-slate-400 font-normal">1-Click Regimens</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {/* Default protocols */}
          {clinicalProtocols.map((pack) => (
            <button
              type="button"
              key={pack.id}
              onClick={() => handleApplyProtocol(pack)}
              className="px-2.5 py-1 bg-gradient-to-r from-teal-50 to-emerald-50 hover:from-teal-100 hover:to-emerald-100 text-teal-900 border border-teal-200/80 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3 h-3 text-teal-700" />
              <span>{pack.title}</span>
            </button>
          ))}

          {/* Backend API Presets for Category */}
          {apiPresets.map((preset, pIdx) => (
            <button
              type="button"
              key={`preset-${pIdx}`}
              onClick={() => handleApplyApiPreset(preset)}
              className="px-2.5 py-1 bg-teal-100/70 hover:bg-teal-200/80 text-teal-950 border border-teal-300 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5"
              title={`Preset template: ${preset.title || preset.name || category}`}
            >
              <Sparkles className="w-3 h-3 text-teal-800" />
              <span>{preset.title || preset.name || `${category} Pack #${pIdx + 1}`}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Prescribed Medications Table */}
      {medicines.length > 0 ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 shadow-2xs">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-400 font-mono uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Medicine & Strength</th>
                <th className="py-2.5 px-3">Frequency</th>
                <th className="py-2.5 px-3">Duration</th>
                <th className="py-2.5 px-3">Qty</th>
                <th className="py-2.5 px-3">Instructions</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white font-medium">
              <AnimatePresence>
                {medicines.map((m, idx) => (
                  <motion.tr
                    key={idx}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="hover:bg-teal-50/30 transition-colors"
                  >
                    <td className="py-2.5 px-3 font-mono text-slate-400 font-bold">{idx + 1}</td>
                    <td className="py-2.5 px-3">
                      <span className="font-extrabold text-slate-900 block">{m.drugName}</span>
                      <span className="text-[10px] font-mono font-bold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100 inline-block mt-0.5">
                        {m.dosage}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700 text-[11px] font-bold">
                      {m.frequency}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700 text-[11px]">
                      {m.duration}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-teal-800 text-[11px] font-bold">
                      {m.quantity || 1}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 text-[11px] italic max-w-[140px] truncate">
                      {m.instructions}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemove(idx)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Remove drug"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-4 bg-slate-50/60 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-400 space-y-1">
          <Pill className="w-5 h-5 text-slate-300 mx-auto" />
          <p>No medications prescribed yet. Search drug autocomplete or select from formulary below.</p>
        </div>
      )}

      {/* 3. Add Custom / Formulary Drug Form */}
      <div className="p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Pill className="w-3.5 h-3.5 text-teal-700" />
            <span>Medication Details</span>
          </span>

          <select
            value={selectedMedId}
            onChange={handleSelectFormulary}
            className="text-xs bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-slate-700 font-bold focus:ring-1 focus:ring-teal-700"
          >
            <option value="">-- Choose from Hospital Formulary --</option>
            {FORMULARY_MEDICATIONS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.commonDosage}) - {m.category}
              </option>
            ))}
          </select>
        </div>

        {medError && (
          <div className="p-2.5 px-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span className="font-semibold">{medError}</span>
          </div>
        )}

        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {/* Drug Name with Live Autocomplete */}
            <div className="relative" ref={dropdownRef}>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">
                  Medicine Name *
                </label>
                {isSearching && (
                  <span className="text-[9px] text-teal-700 font-mono animate-pulse">
                    Searching drug index...
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  ref={medicineInputRef}
                  type="text"
                  value={customDrugName}
                  onChange={(e) => {
                    setCustomDrugName(e.target.value);
                    if (medError) setMedError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddMedicine(e);
                    }
                  }}
                  onFocus={() => {
                    if (searchResults.length > 0) setShowDropdown(true);
                  }}
                  placeholder="e.g. Telmisartan, Atorvastatin, Metoprolol..."
                  className="w-full pl-3 pr-8 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-700"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Autocomplete Dropdown */}
              {showDropdown && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-30 max-h-48 overflow-y-auto divide-y divide-slate-100">
                  {searchResults.map((item, sIdx) => {
                    const itemName = item.drugName || item.name || '';
                    return (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() => handleSelectSearchResult(item)}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-teal-50 flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <div>
                          <span className="font-bold text-slate-900 block">{itemName}</span>
                          {item.dosage && (
                            <span className="text-[10px] text-slate-400 font-mono">
                              Strength: {item.dosage}
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] font-bold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                          Select
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Strength / Dosage *
              </label>
              <input
                type="text"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMedicine(e);
                  }
                }}
                placeholder="e.g. 40mg, 500mg, 5ml"
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-1 focus:ring-teal-700"
              >
                {frequencyOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Duration
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-1 focus:ring-teal-700"
              >
                {durationOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                max="500"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMedicine(e);
                  }
                }}
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Food Instructions
              </label>
              <input
                type="text"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMedicine(e);
                  }
                }}
                placeholder="After food, with water..."
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-700"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleAddMedicine}
              className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl transition-all shadow-2xs cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add to Prescription</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
