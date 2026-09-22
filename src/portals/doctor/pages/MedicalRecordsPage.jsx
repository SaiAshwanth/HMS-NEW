import React, { useState } from 'react';
import { useDoctorStore } from '../stores/useDoctorStore';
import { LabReportViewerModal } from '../components/emr/LabReportViewerModal';
import { AddEMRNoteModal } from '../components/emr/AddEMRNoteModal';
import {
  FileText,
  Search,
  Calendar,
  Activity,
  TestTube2,
  Image as ImageIcon,
  Plus,
  Clock,
  User,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

export const MedicalRecordsPage = () => {
  const { emrRecords } = useDoctorStore();

  const [selectedRecordId, setSelectedRecordId] = useState(emrRecords[0]?.id || 'emr-01');
  const [search, setSearch] = useState('');
  const [activeSubTab, setActiveSubTab] = useState('timeline'); // 'timeline', 'labs', 'imaging'

  // Modals
  const [activeReportForModal, setActiveReportForModal] = useState(null);
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);

  const activeRecord =
    emrRecords.find((r) => r.id === selectedRecordId) || emrRecords[0];

  const filteredRecords = emrRecords.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.patientName.toLowerCase().includes(q) ||
      r.uhid.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">
              Electronic Medical Records (EMR / EHR)
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
              Longitudinal Health Records
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Historical clinical notes, past admission summaries, diagnostic lab panels, and cardiac imaging
          </p>
        </div>

        <button
          onClick={() => setIsAddNoteModalOpen(true)}
          className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Add Progress Note</span>
        </button>
      </div>

      {/* Main EMR Layout: Left Patient Selector (4 cols) & Right Detailed EHR (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Patient Selector List (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          {/* Search box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by UHID or Patient Name..."
              className="w-full pl-8 pr-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-700"
            />
          </div>

          <div className="space-y-2">
            {filteredRecords.map((r) => {
              const isSelected = r.id === selectedRecordId;
              return (
                <div
                  key={r.id}
                  onClick={() => setSelectedRecordId(r.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-teal-50/50 border-teal-300 shadow-xs ring-1 ring-teal-500/20'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-xs text-gray-900">
                      {r.patientName}
                    </h4>
                    <span className="font-mono text-[10px] text-gray-400">
                      {r.uhid}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1">
                    {r.age}y / {r.gender} • Blood Group: <span className="font-bold text-rose-600">{r.bloodGroup}</span>
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-teal-800 font-semibold mt-2 pt-2 border-t border-gray-100">
                    <span>{r.timeline?.length || 0} Visits</span>
                    <span>•</span>
                    <span>{r.labReports?.length || 0} Labs</span>
                    <span>•</span>
                    <span>{r.imagingReports?.length || 0} Scans</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Detailed Patient Record View (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {activeRecord ? (
            <>
              {/* Patient Banner */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-gray-900">
                    {activeRecord.patientName}
                  </h2>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">
                    UHID: {activeRecord.uhid} • Age: {activeRecord.age} • Gender: {activeRecord.gender} • Blood Group: {activeRecord.bloodGroup}
                  </p>
                </div>

                {/* Sub-tab switcher */}
                <div className="bg-gray-100 p-1 rounded-xl flex items-center gap-1 border border-gray-200">
                  <button
                    onClick={() => setActiveSubTab('timeline')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                      activeSubTab === 'timeline'
                        ? 'bg-white text-gray-900 shadow-xs'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    Visits & Timeline
                  </button>
                  <button
                    onClick={() => setActiveSubTab('labs')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                      activeSubTab === 'labs'
                        ? 'bg-white text-gray-900 shadow-xs'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    Diagnostic Labs ({activeRecord.labReports?.length || 0})
                  </button>
                  <button
                    onClick={() => setActiveSubTab('imaging')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                      activeSubTab === 'imaging'
                        ? 'bg-white text-gray-900 shadow-xs'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    Imaging & Scans ({activeRecord.imagingReports?.length || 0})
                  </button>
                </div>
              </div>

              {/* Sub-tab 1: Timeline */}
              {activeSubTab === 'timeline' && (
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-6">
                  <h3 className="text-xs font-black text-gray-700 uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-4 h-4 text-teal-700" />
                    <span>Longitudinal Clinical History</span>
                  </h3>

                  <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-teal-200">
                    {activeRecord.timeline?.map((item, idx) => (
                      <div key={idx} className="relative group">
                        <div className="absolute -left-[27px] top-1.5 w-3.5 h-3.5 rounded-full bg-teal-600 ring-4 ring-teal-50" />
                        <div className="p-4 bg-gray-50/70 border border-gray-100 rounded-2xl hover:border-teal-200 hover:bg-white transition-colors">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                              {item.date}
                            </span>
                            <span className="text-[11px] font-semibold text-gray-400">
                              {item.doctor}
                            </span>
                          </div>
                          <h4 className="font-extrabold text-xs text-gray-900 mt-1">
                            {item.title}
                          </h4>
                          <p className="text-xs text-gray-600 leading-relaxed mt-1">
                            {item.summary}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sub-tab 2: Lab Reports */}
              {activeSubTab === 'labs' && (
                <div className="space-y-4">
                  {activeRecord.labReports?.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
                      <TestTube2 className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-xs text-gray-400">No laboratory test records available.</p>
                    </div>
                  ) : (
                    activeRecord.labReports?.map((report) => (
                      <div
                        key={report.id}
                        className="bg-white rounded-3xl p-5 border border-gray-200 hover:border-teal-300 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-start justify-between pb-3 border-b border-gray-100">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-extrabold text-sm text-gray-900">
                                {report.title}
                              </h4>
                              {report.isAbnormal && (
                                <span className="text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3" /> Elevated Values
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              {report.date} • {report.department}
                            </p>
                          </div>

                          <button
                            onClick={() => setActiveReportForModal(report)}
                            className="px-3.5 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1"
                          >
                            <span>Open Report</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Parameter list preview */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
                          {report.parameters?.slice(0, 3).map((p, i) => (
                            <div key={i} className="p-2 bg-gray-50 rounded-xl border border-gray-100 text-xs">
                              <span className="text-[10px] text-gray-400 block truncate">{p.name}</span>
                              <span className={`font-mono font-bold ${p.status === 'High' ? 'text-rose-700' : 'text-gray-900'}`}>
                                {p.value} {p.unit}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Sub-tab 3: Imaging Scans */}
              {activeSubTab === 'imaging' && (
                <div className="space-y-4">
                  {activeRecord.imagingReports?.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
                      <ImageIcon className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-xs text-gray-400">No imaging scans recorded for this patient.</p>
                    </div>
                  ) : (
                    activeRecord.imagingReports?.map((scan) => (
                      <div
                        key={scan.id}
                        className="bg-white rounded-3xl p-5 border border-gray-200 hover:border-teal-300 transition-all flex flex-col sm:flex-row items-center gap-4"
                      >
                        <img
                          src={scan.imagePreview}
                          alt={scan.title}
                          className="w-full sm:w-36 h-28 object-cover rounded-2xl border border-gray-200"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-mono text-teal-700 font-bold bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                            {scan.modality}
                          </span>
                          <h4 className="font-extrabold text-sm text-gray-900 mt-1">
                            {scan.title}
                          </h4>
                          <p className="text-[11px] text-gray-500">{scan.date}</p>
                          <p className="text-xs text-gray-700 mt-1 line-clamp-2 italic">
                            "{scan.conclusion}"
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveReportForModal(scan)}
                          className="px-3 py-1.5 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-xl"
                        >
                          View Scan
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200">
              <User className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-400">Select a patient from the list to view EMR.</p>
            </div>
          )}
        </div>
      </div>

      {/* Lab / Scan Viewer Modal */}
      {activeReportForModal && (
        <LabReportViewerModal
          report={activeReportForModal}
          patientName={activeRecord?.patientName}
          uhid={activeRecord?.uhid}
          onClose={() => setActiveReportForModal(null)}
        />
      )}

      {/* Add EMR Note Modal */}
      {isAddNoteModalOpen && activeRecord && (
        <AddEMRNoteModal
          patientId={activeRecord.patientId}
          patientName={activeRecord.patientName}
          uhid={activeRecord.uhid}
          onClose={() => setIsAddNoteModalOpen(false)}
        />
      )}
    </div>
  );
};
