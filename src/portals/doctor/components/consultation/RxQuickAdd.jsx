import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
} from 'lucide-react';

export const RxQuickAdd = ({ medicines = [], onChange }) => {
  const [selectedMedId, setSelectedMedId] = useState('');
  const [customDrugName, setCustomDrugName] = useState('');
  const [dosage, setDosage] = useState('20mg');
  const [frequency, setFrequency] = useState('1-0-0 (Morning)');
  const [duration, setDuration] = useState('30 Days');
  const [instructions, setInstructions] = useState('Take after food');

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
        },
        {
          drugName: 'Clopidogrel Bisulfate',
          dosage: '75mg',
          frequency: '0-1-0 (Afternoon)',
          duration: '30 Days',
          instructions: 'Take post lunch',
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
        },
      ],
    },
  ];

  const handleApplyProtocol = (protocol) => {
    const existingNames = new Set(medicines.map((m) => m.drugName.toLowerCase()));
    const newItems = protocol.drugs.filter(
      (d) => !existingNames.has(d.drugName.toLowerCase())
    );
    onChange([...medicines, ...newItems]);
  };

  const handleSelectFormulary = (e) => {
    const medId = e.target.value;
    setSelectedMedId(medId);
    if (medId) {
      const med = FORMULARY_MEDICATIONS.find((m) => m.id === medId);
      if (med) {
        setCustomDrugName(med.name);
        setDosage(med.commonDosage);
        setFrequency(med.defaultFrequency);
        setDuration(med.defaultDuration);
        setInstructions(med.instructions);
      }
    }
  };

  const handleAddMedicine = (e) => {
    e.preventDefault();
    const drug = customDrugName.trim();
    if (!drug) return;

    const newMed = {
      drugName: drug,
      dosage,
      frequency,
      duration,
      instructions,
    };

    onChange([...medicines, newMed]);
    setSelectedMedId('');
    setCustomDrugName('');
    setInstructions('Take after food');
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
            <span>Fast Protocol Packs</span>
          </span>
          <span className="text-[10px] text-slate-400 font-normal">1-Click Regimens</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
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
          <p>No medications prescribed yet. Select from formulary or add below.</p>
        </div>
      )}

      {/* 3. Add Custom / Formulary Drug Form */}
      <div className="p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-teal-700" />
            <span>Add Medication</span>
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

        <form onSubmit={handleAddMedicine} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Medicine Name
              </label>
              <input
                type="text"
                value={customDrugName}
                onChange={(e) => setCustomDrugName(e.target.value)}
                placeholder="e.g. Atorvastatin, Aspirin, Metoprolol..."
                required
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Strength / Dosage
              </label>
              <input
                type="text"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="e.g. 20mg, 500mg, 5ml"
                required
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              >
                <option value="1-0-0 (Morning)">1-0-0 (Morning)</option>
                <option value="1-0-1 (Twice daily)">1-0-1 (Twice daily)</option>
                <option value="1-1-1 (Thrice daily)">1-1-1 (Thrice daily)</option>
                <option value="0-0-1 (Night)">0-0-1 (Night)</option>
                <option value="SOS (As needed)">SOS (As needed)</option>
                <option value="Stat (Immediate single dose)">Stat (Immediate single dose)</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Duration
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              >
                <option value="5 Days">5 Days</option>
                <option value="7 Days">7 Days</option>
                <option value="14 Days">14 Days</option>
                <option value="30 Days">30 Days</option>
                <option value="60 Days">60 Days</option>
                <option value="90 Days">90 Days</option>
                <option value="Continuous">Continuous</option>
              </select>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Food Instructions
              </label>
              <input
                type="text"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="After food, with water..."
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl transition-all shadow-2xs cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add to Prescription</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
