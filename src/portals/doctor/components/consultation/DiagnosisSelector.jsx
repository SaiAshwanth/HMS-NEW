import React, { useState } from 'react';
import { ICD10_DIAGNOSES } from '../../data/medicalDictionary';
import { Search, Plus, X, Tag } from 'lucide-react';

export const DiagnosisSelector = ({ selectedDiagnoses = [], onChange }) => {
  const [query, setQuery] = useState('');
  const [customInput, setCustomInput] = useState('');

  const filtered = query.trim()
    ? ICD10_DIAGNOSES.filter(
        (d) =>
          d.name.toLowerCase().includes(query.toLowerCase()) ||
          d.code.toLowerCase().includes(query.toLowerCase()) ||
          d.category.toLowerCase().includes(query.toLowerCase())
      )
    : ICD10_DIAGNOSES.slice(0, 6);

  const handleAdd = (diag) => {
    if (!selectedDiagnoses.some((d) => d.code === diag.code)) {
      onChange([...selectedDiagnoses, diag]);
    }
    setQuery('');
  };

  const handleRemove = (code) => {
    onChange(selectedDiagnoses.filter((d) => d.code !== code));
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const custom = {
      code: 'PROV-' + Math.floor(100 + Math.random() * 900),
      name: customInput.trim(),
      category: 'Provisional Clinical',
    };
    onChange([...selectedDiagnoses, custom]);
    setCustomInput('');
  };

  return (
    <div className="space-y-3">
      {/* Selected tags */}
      <div className="flex flex-wrap items-center gap-1.5 min-h-[34px]">
        {selectedDiagnoses.length === 0 ? (
          <span className="text-xs text-gray-400 italic">
            No diagnosis added yet. Search or click below.
          </span>
        ) : (
          selectedDiagnoses.map((d) => (
            <span
              key={d.code}
              className="inline-flex items-center gap-1.5 bg-teal-50 text-teal-900 border border-teal-200 px-2.5 py-1 rounded-xl text-xs font-semibold"
            >
              <span className="font-mono text-[10px] text-teal-700 font-black">
                {d.code}
              </span>
              <span>{d.name}</span>
              <button
                type="button"
                onClick={() => handleRemove(d.code)}
                className="hover:text-rose-600 ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))
        )}
      </div>

      {/* Search and Fast Add */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search ICD-10 code or condition (e.g. Angina, Hypertension, I20.9)..."
          className="w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:bg-white"
        />
      </div>

      {/* Suggestions Pills */}
      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
        {filtered.map((d) => {
          const isSelected = selectedDiagnoses.some((s) => s.code === d.code);
          return (
            <button
              type="button"
              key={d.code}
              disabled={isSelected}
              onClick={() => handleAdd(d)}
              className={`text-[11px] font-medium px-2 py-1 rounded-lg border transition-all text-left flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-60'
                  : 'bg-white hover:bg-teal-50 hover:border-teal-300 text-gray-700 border-gray-200'
              }`}
            >
              <span className="font-mono font-bold text-gray-500 text-[10px]">{d.code}</span>
              <span>{d.name}</span>
              {!isSelected && <Plus className="w-3 h-3 text-teal-600" />}
            </button>
          );
        })}
      </div>

      {/* Custom Diagnosis Form */}
      <form onSubmit={handleAddCustom} className="flex gap-2 pt-1">
        <input
          type="text"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          placeholder="Or type custom provisional diagnosis..."
          className="flex-1 px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700"
        />
        <button
          type="submit"
          className="px-3 py-1.5 bg-gray-800 hover:bg-gray-900 text-white text-xs font-bold rounded-xl"
        >
          Add Custom
        </button>
      </form>
    </div>
  );
};
