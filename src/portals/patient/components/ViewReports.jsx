import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import { Search, Download, Eye, FileSpreadsheet, X, Home } from 'lucide-react';

const PRIMARY = '#0D9488';
const PRIMARY_DARK = '#0F766E';
const ff = "'Plus Jakarta Sans', system-ui, sans-serif";


const ViewReports = () => {
  const { reports, setActiveTab } = usePatient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedReport, setSelectedReport] = useState(null);

  const reportTypes = ['All', 'Lab Test', 'Diagnostic Scan'];

  const filteredReports = reports.filter((rep) => {
    const matchesType = selectedType === 'All' || rep.type === selectedType;
    const matchesSearch =
      rep.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rep.doctor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rep.department.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6" style={{ fontFamily: ff }}>

      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[9px] font-mono tracking-[0.2em] font-bold uppercase" style={{ color: PRIMARY }}>
              LUNAR HOSPITALS — PATIENT PORTAL
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight" style={{ color: '#0F172A' }}>
            MEDICAL RECORDS & DIAGNOSTICS
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Access verified lab results, holter scans, and clinical diagnostic summaries.
          </p>
        </div>

        {/* Search, Filter & Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-300 hover:bg-teal-50/50 text-xs font-bold font-mono uppercase tracking-wider transition-all shadow-2xs cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <span>Back to Home</span>
          </button>

          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search reports or doctors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-full text-xs font-medium border border-slate-200 bg-white text-slate-900 focus:outline-none shadow-xs"
            />
          </div>
          <div className="flex bg-white p-1 rounded-xl border border-slate-200/80 shadow-xs overflow-x-auto max-w-full scrollbar-none">
            {reportTypes.map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className="whitespace-nowrap px-3 py-1.5 text-[10.5px] font-mono font-bold rounded-lg uppercase tracking-wide transition-all cursor-pointer"
                style={
                  selectedType === type
                    ? { background: PRIMARY, color: 'white' }
                    : { color: '#64748b' }
                }
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredReports.map((report) => (
          <div
            key={report.id}
            className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex justify-between items-start mb-3">
                <span
                  className="text-[9.5px] font-mono font-bold px-2.5 py-0.5 rounded-md"
                  style={{ color: PRIMARY, background: `${PRIMARY}12` }}
                >
                  {report.id}
                </span>
                <span className="text-[9.5px] font-mono font-extrabold uppercase px-2 py-0.5 rounded-full" style={{ color: '#059669', background: '#05966912' }}>
                  {report.status}
                </span>
              </div>

              <div className="flex items-start gap-3 mb-3">
                <div
                  className="p-2.5 rounded-xl shrink-0"
                  style={{ background: `${PRIMARY}12` }}
                >
                  <FileSpreadsheet className="w-5 h-5" style={{ color: PRIMARY }} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm text-slate-900 leading-snug">{report.title}</h3>
                  <p className="text-xs font-semibold mt-0.5 truncate" style={{ color: PRIMARY }}>
                    {report.department} • {report.doctor}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 line-clamp-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                {report.summary}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-mono">Date: {report.date}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedReport(report)}
                  className="p-2 rounded-xl transition-colors cursor-pointer"
                  style={{ background: `${PRIMARY}12`, color: PRIMARY }}
                  title="View Detail"
                  onMouseEnter={e => e.currentTarget.style.background = `${PRIMARY}22`}
                  onMouseLeave={e => e.currentTarget.style.background = `${PRIMARY}12`}
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => alert(`Downloading PDF report ${report.id} (${report.fileSize})...`)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                  title="Download PDF"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-2.5 sm:p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-8 shadow-2xl border border-slate-200/80 max-h-[92vh] overflow-y-auto space-y-5 sm:space-y-6">
            <div className="flex justify-between items-start pb-4 border-b border-slate-100 gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-mono font-bold" style={{ color: PRIMARY }}>
                  {selectedReport.id} • {selectedReport.type}
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1 uppercase tracking-tight">
                  {selectedReport.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ordered by {selectedReport.doctor} ({selectedReport.department}) on {selectedReport.date}
                </p>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Results Table */}
            <div>
              <h4 className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.15em] text-slate-700 mb-3">
                BIOMARKER & ANALYTE RESULTS
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200/70">
                <table className="w-full text-left text-xs min-w-[420px]">
                  <thead className="bg-slate-50 text-slate-500 font-mono font-bold border-b border-slate-200/60 uppercase text-[9.5px]">
                    <tr>
                      <th className="p-2.5 sm:p-3">Test Name</th>
                      <th className="p-2.5 sm:p-3">Observed Value</th>
                      <th className="p-2.5 sm:p-3">Reference Interval</th>
                      <th className="p-2.5 sm:p-3">Flag</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-900 font-medium">
                    {selectedReport.results.map((res, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/60">
                        <td className="p-2.5 sm:p-3 font-bold">{res.name}</td>
                        <td className="p-2.5 sm:p-3 font-mono">{res.value}</td>
                        <td className="p-2.5 sm:p-3 text-slate-400">{res.refRange}</td>
                        <td className="p-2.5 sm:p-3">
                          <span
                            className="px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold uppercase"
                            style={
                              res.status === 'Normal' || res.status === 'Optimal'
                                ? { color: '#059669', background: '#05966912' }
                                : { color: '#D97706', background: '#D9770612' }
                            }
                          >
                            {res.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Clinical Summary */}
            <div>
              <h4 className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.15em] text-slate-700 mb-2">
                CLINICAL IMPRESSION & DOCTOR SUMMARY
              </h4>
              <p
                className="text-xs sm:text-sm text-slate-700 p-3.5 sm:p-4 rounded-xl leading-relaxed border"
                style={{ background: `${PRIMARY}06`, borderColor: `${PRIMARY}20` }}
              >
                {selectedReport.summary}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <span className="text-[10.5px] sm:text-[11px] text-slate-400 font-mono">Digitally signed by Pathologist</span>
              <button
                onClick={() => alert(`Downloading full PDF artifact for ${selectedReport.id}`)}
                className="w-full sm:w-auto justify-center text-white font-mono font-bold py-2.5 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] flex items-center gap-2 transition-colors cursor-pointer"
                style={{ background: PRIMARY }}
                onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
                onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
              >
                <Download className="w-4 h-4" /> DOWNLOAD OFFICIAL PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewReports;
