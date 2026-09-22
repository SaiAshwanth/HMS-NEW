import React, { useState } from 'react';
import { FORMULARY_MEDICATIONS } from '../../data/medicalDictionary';
import { Pill, Plus, Trash2, Check, AlertCircle } from 'lucide-react';

export const RxQuickAdd = ({ medicines = [], onChange }) => {
  const [selectedMedId, setSelectedMedId] = useState('');
  const [customDrugName, setCustomDrugName] = useState('');
  const [dosage, setDosage] = useState('20mg');
  const [frequency, setFrequency] = useState('1-0-0 (Morning)');
  const [duration, setDuration] = useState('30 Days');
  const [instructions, setInstructions] = useState('Take after food');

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
      {/* Table of Prescribed Medicines */}
      {medicines.length > 0 ? (
        <div className="overflow-x-auto rounded-2xl border border-gray-200">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-200 text-gray-500 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Medicine & Strength</th>
                <th className="py-2.5 px-3">Frequency</th>
                <th className="py-2.5 px-3">Duration</th>
                <th className="py-2.5 px-3">Instructions</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white font-medium">
              {medicines.map((m, idx) => (
                <tr key={idx} className="hover:bg-gray-50/60">
                  <td className="py-2.5 px-3 font-mono text-gray-400">{idx + 1}</td>
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-gray-900 block">{m.drugName}</span>
                    <span className="text-[11px] text-teal-700">{m.dosage}</span>
                  </td>
                  <td className="py-2.5 px-3 text-gray-700">{m.frequency}</td>
                  <td className="py-2.5 px-3 text-gray-700">{m.duration}</td>
                  <td className="py-2.5 px-3 text-gray-500 text-[11px]">{m.instructions}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-4 bg-gray-50/60 border border-dashed border-gray-200 rounded-2xl text-center text-xs text-gray-400">
          No medicines prescribed yet for this consultation. Add below.
        </div>
      )}

      {/* Add Medicine Mini-Form */}
      <div className="p-4 bg-teal-50/30 border border-teal-100 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-teal-900 uppercase tracking-wider flex items-center gap-1.5">
            <Pill className="w-3.5 h-3.5 text-teal-700" />
            <span>Prescribe Medication</span>
          </span>
          <span className="text-[11px] text-gray-500">From Hospital Formulary</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {/* Formulary Select */}
          <div>
            <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
              Select Drug
            </label>
            <select
              value={selectedMedId}
              onChange={handleSelectFormulary}
              className="w-full px-2.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:ring-1 focus:ring-teal-700"
            >
              <option value="">-- Choose Formulary --</option>
              {FORMULARY_MEDICATIONS.map((med) => (
                <option key={med.id} value={med.id}>
                  {med.name} ({med.commonDosage})
                </option>
              ))}
            </select>
          </div>

          {/* Drug Name / Custom */}
          <div>
            <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
              Drug Name *
            </label>
            <input
              type="text"
              value={customDrugName}
              onChange={(e) => setCustomDrugName(e.target.value)}
              placeholder="e.g. Atorvastatin..."
              className="w-full px-2.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:ring-1 focus:ring-teal-700"
            />
          </div>

          {/* Dosage */}
          <div>
            <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
              Dosage Strength
            </label>
            <input
              type="text"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              placeholder="e.g. 20mg / 500mg"
              className="w-full px-2.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:ring-1 focus:ring-teal-700"
            />
          </div>

          {/* Frequency */}
          <div>
            <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
              Frequency
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full px-2.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:ring-1 focus:ring-teal-700"
            >
              <option value="1-0-0 (Morning)">1-0-0 (Morning)</option>
              <option value="0-0-1 (Night)">0-0-1 (Night)</option>
              <option value="1-0-1 (Twice daily)">1-0-1 (Twice daily)</option>
              <option value="1-1-1 (Thrice daily)">1-1-1 (Thrice daily)</option>
              <option value="SOS (As needed)">SOS (As needed)</option>
              <option value="Once Weekly">Once Weekly</option>
            </select>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
              Duration
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-2.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:ring-1 focus:ring-teal-700"
            >
              <option value="3 Days">3 Days</option>
              <option value="5 Days">5 Days</option>
              <option value="7 Days">7 Days</option>
              <option value="14 Days">14 Days</option>
              <option value="30 Days">30 Days</option>
              <option value="60 Days">60 Days</option>
              <option value="90 Days">90 Days</option>
            </select>
          </div>
        </div>

        {/* Instructions & Add Button */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Special instructions (e.g. Take 30 mins before breakfast)..."
            className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:ring-1 focus:ring-teal-700"
          />
          <button
            type="button"
            onClick={handleAddMedicine}
            disabled={!customDrugName.trim()}
            className="px-4 py-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Medication</span>
          </button>
        </div>
      </div>
    </div>
  );
};
