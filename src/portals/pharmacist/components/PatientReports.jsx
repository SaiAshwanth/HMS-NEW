import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical, ScanLine, Activity, FileText, Paperclip, CheckCircle2, Clock, MinusCircle, X, Download, FileSearch, Eye } from 'lucide-react';
import { SearchInput, Select, Button } from './PharmacyUI';
import { getPatientReports } from '../data/patientReports';
import { formatDate } from '../utils/date';
import { cn } from '../../../utils/cn';

// Restrained palette: navy for identity/text, teal for actions, colour only on status.
const NAVY = 'text-[#0F2A44]';
const STATUSES = ['Verified', 'Pending', 'Unavailable'];

const TYPE_ICON = { laboratory: FlaskConical, radiology: ScanLine, diagnostic: Activity };
const typeIcon = (type = '') => TYPE_ICON[type.toLowerCase()] || FileText;
const typeLabel = (type = '') => `${type || 'Medical'} Report`;
const pad = (n) => String(n).padStart(2, '0');
const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

const STATUS_STYLE = {
  Verified: { icon: CheckCircle2, cls: 'text-emerald-700' },
  Pending: { icon: Clock, cls: 'text-amber-700' },
  Unavailable: { icon: MinusCircle, cls: 'text-slate-500' },
};

// Text + icon, never colour alone.
export const ReportStatus = ({ status, className }) => {
  const s = STATUS_STYLE[status] || STATUS_STYLE.Unavailable;
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap', s.cls, className)}>
      <s.icon className="w-3.5 h-3.5" aria-hidden="true" />
      {status}
    </span>
  );
};

const Attached = () => (
  <span className="inline-flex items-center gap-1 text-xs text-slate-500 whitespace-nowrap">
    <Paperclip className="w-3.5 h-3.5" aria-hidden="true" /> Attached
  </span>
);

// ---------------------------------------------------------------------------
// Report preview — slides in over the prescription drawer (full screen on phones)
// ---------------------------------------------------------------------------

const InfoRow = ({ label, children }) => (
  <div className="flex items-baseline justify-between gap-4 py-2 border-b border-slate-100 last:border-0">
    <dt className="text-[13px] text-slate-500">{label}</dt>
    <dd className={cn('text-[13px] font-medium text-right', NAVY)}>{children}</dd>
  </div>
);

const hasContent = (r) => !!(r.details || r.results || r.findings || r.impression || r.remarks);
const SectionTitle = ({ children }) => <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">{children}</div>;
const FLAG_CLS = { High: 'text-rose-700', Low: 'text-amber-700' };

// The report itself: study details, results/findings, impression and remarks.
const ReportDocument = ({ report, patient }) => (
  <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
    {!report.fileUrl && (
      <div className="px-5 py-2 bg-amber-50 border-b border-amber-200 text-[11px] font-semibold text-amber-800 rounded-t-lg">
        Demo data — sample values, not real patient results
      </div>
    )}
    <div className="p-5">
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <div className={cn('text-xs font-bold tracking-wide', NAVY)}>LUNAR HOSPITALS</div>
          <div className="text-[11px] text-slate-500">{report.source}</div>
        </div>
        <div className="text-right text-[11px] text-slate-500">
          <div className="font-mono">{report.id}</div>
          <div>{formatDate(report.date)}</div>
        </div>
      </div>
      <div className={cn('text-[15px] font-semibold mt-4', NAVY)}>{report.name}</div>
      <div className="text-xs text-slate-500">{typeLabel(report.type)}</div>
      <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
        <div><div className="text-slate-500">Patient</div><div className={cn('font-medium', NAVY)}>{patient.name}{patient.age ? ` · ${patient.age} y` : ''}{patient.gender ? ` · ${patient.gender}` : ''}</div></div>
        <div><div className="text-slate-500">Patient ID</div><div className={cn('font-mono font-medium', NAVY)}>{patient.id}</div></div>
      </div>

      {report.details && (
        <div className="mt-5">
          <SectionTitle>Specimen / study details</SectionTitle>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
            {report.details.map(([k, v]) => (
              <React.Fragment key={k}><dt className="text-slate-500">{k}</dt><dd className="text-slate-800">{v}</dd></React.Fragment>
            ))}
          </dl>
        </div>
      )}

      {report.results && (
        <div className="mt-5">
          <SectionTitle>Results</SectionTitle>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-200">
                  <th className="py-1.5 pr-3 font-medium">Test</th>
                  <th className="py-1.5 pr-3 font-medium">Result</th>
                  <th className="py-1.5 font-medium">Reference range</th>
                </tr>
              </thead>
              <tbody>
                {report.results.map((x) => (
                  <tr key={x.test} className="border-b border-slate-100 last:border-0 align-top">
                    <td className="py-1.5 pr-3 text-slate-800">{x.test}</td>
                    <td className={cn('py-1.5 pr-3 font-semibold whitespace-nowrap tabular-nums', FLAG_CLS[x.flag] || 'text-slate-900')}>
                      {x.value} <span className="font-normal text-slate-500">{x.unit}</span>
                      {x.flag && <span className="ml-1 text-[10px] font-bold uppercase">{x.flag}</span>}
                    </td>
                    <td className="py-1.5 text-slate-600">{x.range}{x.range !== '—' && x.unit ? ` ${x.unit}` : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {report.findings && (
        <div className="mt-5">
          <SectionTitle>Findings</SectionTitle>
          <ul className="list-disc pl-4 space-y-1 text-xs text-slate-800">{report.findings.map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
      )}

      {report.impression && (
        <div className="mt-5">
          <SectionTitle>Impression</SectionTitle>
          <p className={cn('text-xs font-semibold', NAVY)}>{report.impression}</p>
        </div>
      )}

      {report.remarks && (
        <div className="mt-5">
          <SectionTitle>Remarks</SectionTitle>
          <p className="text-xs text-slate-800">{report.remarks}</p>
        </div>
      )}

      {report.reportedBy && (
        <div className="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between gap-3 text-[11px] text-slate-500">
          <span>Reported by <span className="font-medium text-slate-700">{report.reportedBy}</span></span>
          <ReportStatus status={report.status} />
        </div>
      )}
    </div>
  </div>
);

const ReportPreview = ({ report, patient, onClose }) => {
  const closeRef = useRef(null);

  // Escape closes only the preview, not the prescription drawer underneath.
  useEffect(() => {
    if (!report) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
    };
    window.addEventListener('keydown', onKey, true);
    closeRef.current?.focus();
    return () => window.removeEventListener('keydown', onKey, true);
  }, [report, onClose]);

  const isImage = report && (report.fileType === 'image' || /\.(png|jpe?g|gif|webp)(\?|$)/i.test(report.fileUrl || ''));

  return createPortal(
    <AnimatePresence>
      {report && (
        <div className="fixed inset-0 z-[80] text-slate-900">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/30" />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`${report.name} preview`}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            className="absolute inset-y-0 right-0 w-full sm:max-w-xl bg-[#F7F9FB] shadow-2xl border-l border-slate-200 flex flex-col"
          >
            <header className="flex items-start justify-between gap-3 px-5 sm:px-6 py-4 bg-white border-b border-slate-200 shrink-0">
              <div className="min-w-0">
                <h2 className={cn('text-[17px] font-semibold leading-snug', NAVY)}>{report.name}</h2>
                <p className="text-[13px] text-slate-500">{typeLabel(report.type)}</p>
              </div>
              <button ref={closeRef} type="button" onClick={onClose} aria-label="Close report preview" className="w-8 h-8 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0 focus:outline-none focus:ring-2 focus:ring-teal-500/40">
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
              <section>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Patient</div>
                <div className={cn('text-sm font-semibold', NAVY)}>
                  {patient.name} <span className="text-slate-400 font-normal">•</span> <span className="font-mono">{patient.id}</span>
                </div>
              </section>

              <section className="rounded-lg border border-slate-200 bg-white px-4 py-1">
                <dl>
                  <InfoRow label="Date">{formatDate(report.date)}</InfoRow>
                  <InfoRow label="Department">{report.source || '—'}</InfoRow>
                  <InfoRow label="Status"><ReportStatus status={report.status} /></InfoRow>
                  <InfoRow label="Report ID"><span className="font-mono">{report.id}</span></InfoRow>
                  <InfoRow label="Attachment">{report.attachment ? <Attached /> : <span className="text-slate-400 font-normal">None</span>}</InfoRow>
                </dl>
              </section>

              <section>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Report preview</div>
                {report.fileUrl ? (
                  isImage ? (
                    <img src={report.fileUrl} alt={report.name} className="w-full rounded-lg border border-slate-200 bg-white" />
                  ) : (
                    <iframe src={report.fileUrl} title={report.name} className="w-full h-[60vh] rounded-lg border border-slate-200 bg-white" />
                  )
                ) : hasContent(report) ? (
                  <ReportDocument report={report} patient={patient} />
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                    <FileText className="w-6 h-6 text-slate-300 mx-auto" />
                    <div className={cn('text-sm font-semibold mt-2', NAVY)}>No document attached</div>
                    <p className="text-xs text-slate-500 mt-1">This report has no attached file to preview.</p>
                  </div>
                )}
              </section>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-3.5 bg-white border-t border-slate-200 shrink-0">
              <span className="text-[11px] text-slate-400">{report.fileUrl ? '' : 'Download is available once reports come from the report service.'}</span>
              <div className="flex items-center gap-2 ml-auto">
                <Button variant="ghost" onClick={onClose}>Close</Button>
                {report.fileUrl ? (
                  <a href={report.fileUrl} download target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-teal-800 text-white hover:bg-teal-700">
                    <Download className="w-4 h-4" /> Download Report
                  </a>
                ) : (
                  <Button icon={Download} disabled title="No downloadable file for this report">Download Report</Button>
                )}
              </div>
            </footer>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

// ---------------------------------------------------------------------------
// Patient Reports workspace (Prescription details → Patient Reports tab)
// ---------------------------------------------------------------------------

export const PatientReports = ({ rx, patient: patientRecord }) => {
  const patient = { id: rx.patientId, name: rx.patientName, ...(patientRecord || {}) };
  const reports = useMemo(() => getPatientReports(rx.patientId), [rx.patientId]);

  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  const [status, setStatus] = useState('All');
  const [selectedId, setSelectedId] = useState(null);

  // Reset when a different prescription/patient is opened.
  useEffect(() => { setQuery(''); setType('All'); setStatus('All'); setSelectedId(null); }, [rx.patientId]);

  const types = useMemo(() => [...new Set(reports.map((r) => r.type))], [reports]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) =>
      (!q || `${r.name} ${r.type} ${r.source}`.toLowerCase().includes(q)) &&
      (type === 'All' || r.type === type) &&
      (status === 'All' || r.status === status)
    );
  }, [reports, query, type, status]);
  const selected = reports.find((r) => r.id === selectedId) || null;
  const filtersActive = query || type !== 'All' || status !== 'All';
  const clearFilters = () => { setQuery(''); setType('All'); setStatus('All'); };

  return (
    <div>
      {/* 1. Patient header */}
      <section className="rounded-lg border border-slate-200 bg-[#F7F9FB] px-4 py-3.5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-[#12304D] text-white text-sm font-semibold flex items-center justify-center shrink-0" aria-hidden="true">
            {initials(patient.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <div className={cn('text-[17px] font-semibold leading-tight', NAVY)}>{patient.name}</div>
              <div className="text-xs text-slate-500">Patient ID <span className={cn('font-mono font-semibold', NAVY)}>{patient.id}</span></div>
            </div>
            <div className="text-[13px] text-slate-500 mt-0.5">
              {rx.department} <span className="text-slate-300">•</span> <span className="whitespace-nowrap">Prescription <span className="font-mono text-slate-700">{rx.id}</span></span>
            </div>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-200">
          <h3 className={cn('text-sm font-semibold', NAVY)}>Patient Reports</h3>
          <p className="text-xs text-slate-500">Medical reports associated with this patient</p>
        </div>
      </section>

      {reports.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-slate-300 px-6 py-10 text-center">
          <FileSearch className="w-7 h-7 text-slate-300 mx-auto" />
          <div className={cn('text-sm font-semibold mt-3', NAVY)}>No reports available</div>
          <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">There are no laboratory or diagnostic reports associated with this patient.</p>
        </div>
      ) : (
        <>
          {/* 2. Summary */}
          <div className="flex flex-wrap gap-2 mt-4" aria-label="Report summary">
            {[['Reports', reports.length], ...types.map((t) => [t, reports.filter((r) => r.type === t).length])].map(([label, n]) => (
              <span key={label} className="inline-flex items-baseline gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1">
                <span className={cn('text-[13px] font-semibold tabular-nums', NAVY)}>{pad(n)}</span>
                <span className="text-xs text-slate-500">{label}</span>
              </span>
            ))}
          </div>

          {/* 3. Filters */}
          <div className="grid grid-cols-2 sm:grid-cols-[1fr_150px_140px] gap-2 mt-4">
            <SearchInput value={query} onChange={setQuery} placeholder="Search reports..." className="col-span-2 sm:col-span-1" />
            <Select value={type} onChange={setType} label="Report type" options={[{ value: 'All', label: 'All Types' }, ...types.map((t) => ({ value: t, label: t }))]} />
            <Select value={status} onChange={setStatus} label="Report status" options={[{ value: 'All', label: 'All Status' }, ...STATUSES.map((s) => ({ value: s, label: s }))]} />
          </div>

          {/* 4. List */}
          {filtered.length === 0 ? (
            <div className="mt-3 rounded-lg border border-slate-200 bg-white px-6 py-8 text-center">
              <div className={cn('text-sm font-semibold', NAVY)}>No reports match your search</div>
              <button type="button" onClick={clearFilters} className="mt-2 text-xs font-semibold text-teal-700 hover:underline">Clear filters</button>
            </div>
          ) : (
            <ul className="mt-3 rounded-lg border border-slate-200 bg-white divide-y divide-slate-100" aria-label={`Reports for ${patient.name}`}>
              {filtered.map((r) => {
                const Icon = typeIcon(r.type);
                return (
                  <li key={r.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3.5 hover:bg-slate-50/70">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <span className="w-9 h-9 rounded-md border border-slate-200 bg-[#F7F9FB] text-[#12304D]/80 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <button type="button" onClick={() => setSelectedId(r.id)} className={cn('text-[14.5px] font-semibold text-left hover:text-teal-700 leading-snug', NAVY)}>
                          {r.name}
                        </button>
                        <div className="text-[12.5px] text-slate-500 mt-0.5">{r.type} <span className="text-slate-300">•</span> {r.source}</div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
                          <ReportStatus status={r.status} />
                          {r.attachment && <Attached />}
                          <span className="sm:hidden text-xs text-slate-500">{formatDate(r.date)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-4 pl-12 sm:pl-0">
                      <span className="hidden sm:block text-[13px] text-slate-600 whitespace-nowrap tabular-nums">{formatDate(r.date)}</span>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => setSelectedId(r.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-semibold text-[#0F2A44] hover:border-teal-300 hover:text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500/40">
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        {r.fileUrl && (
                          <a href={r.fileUrl} download target="_blank" rel="noreferrer" title={`Download ${r.name}`} aria-label={`Download ${r.name}`} className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100">
                            <Download className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="text-[11px] text-slate-400 mt-2">Showing {filtered.length} of {reports.length} reports</p>
        </>
      )}

      {/* 5. Preview */}
      <ReportPreview report={selected} patient={patient} onClose={() => setSelectedId(null)} />
    </div>
  );
};

export const countPatientReports = (patientId) => getPatientReports(patientId).length;
