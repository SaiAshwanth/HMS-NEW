import React, { useState, useRef } from 'react';
import { usePatient } from '../context/PatientContext';
import { patientService, formatAppointmentDateTime } from '../services/patientService';
import ModalPortal from '../../../components/common/ModalPortal';
import {
  Search, Download, Eye, FileSpreadsheet, X, Home,
  Upload, Plus, AlertCircle, CheckCircle2, RefreshCw, FileText, Trash2
} from 'lucide-react';

const PRIMARY = '#0D9488';
const PRIMARY_DARK = '#0F766E';
const ff = "'Plus Jakarta Sans', system-ui, sans-serif";

const ViewReports = () => {
  const {
    documents = [],
    uploadDocument,
    deleteDocument,
    fetchDocuments,
    isLoadingDocuments,
    documentsError,
    hasProfile,
    setActiveTab
  } = usePatient();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedReport, setSelectedReport] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [reportToDelete, setReportToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Upload Form State
  const [uploadForm, setUploadForm] = useState({
    documentName: '',
    documentType: 'Report',
    documentSource: 'Present',
    file: null,
  });

  const fileInputRef = useRef(null);

  const reportTypes = ['All', 'Report', 'Clinical', 'Surgical', 'Prescription'];

  // Format real backend documents without mock/dummy placeholders
  const allReports = (documents || []).map((doc) => ({
    id: typeof doc.documentId === 'number' ? `DOC-${doc.documentId}` : (doc.id || `DOC-${doc.documentId || 'FILE'}`),
    documentId: doc.documentId || doc.id,
    title: doc.documentName || doc.fileName || 'Medical Document',
    type: doc.documentType || 'Report',
    documentType: doc.documentType || 'Report',
    documentSource: doc.documentSource || 'Present',
    date: doc.uploadedAt || '',
    doctor: doc.doctorName || doc.DoctorName || doc.doctor?.name || '',
    department: doc.department || doc.DepartmentName || '',
    status: doc.status || doc.Status || '',
    fileName: doc.fileName || doc.FileName || '',
    fileType: doc.fileType || doc.FileType || '',
    fileSize: doc.fileSize || doc.FileSize || '',
    summary: doc.notes || doc.Notes || doc.clinicalNotes || doc.ClinicalNotes || doc.description || doc.Description || doc.summary || '',
    results: Array.isArray(doc.results || doc.Results) ? (doc.results || doc.Results) : null,
    isBackend: true
  }));

  const filteredReports = allReports.filter((rep) => {
    const matchesType = selectedType === 'All' || rep.type === selectedType || rep.documentType === selectedType;
    const matchesSearch =
      (rep.title && rep.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (rep.doctor && rep.doctor.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (rep.department && rep.department.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (rep.id && rep.id.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesType && matchesSearch;
  });

  const handleViewReportDetail = async (report) => {
    setSelectedReport(report);
    const docId = report.documentId || report.id;
    if (!docId) return;

    const cleanId = String(docId).replace(/^DOC-/i, '');
    setIsLoadingDetail(true);
    try {
      const res = await patientService.getDocumentDetails(cleanId);
      const data = res?.data || res;
      if (data) {
        setSelectedReport((prev) => ({
          ...prev,
          ...data,
          title: data.DocumentName || data.documentName || prev.title,
          doctor: data.DoctorName || data.doctorName || prev.doctor,
          department: data.DepartmentName || data.departmentName || prev.department,
          date: data.UploadedAt ? (formatAppointmentDateTime ? formatAppointmentDateTime(data.UploadedAt).display : String(data.UploadedAt).split('T')[0]) : prev.date,
          status: data.Status || data.status || prev.status,
          summary: data.Notes || data.notes || data.ClinicalNotes || data.clinicalNotes || data.Description || data.description || prev.summary,
          results: Array.isArray(data.Results || data.results) ? (data.Results || data.results) : prev.results
        }));
      }
    } catch (err) {
      console.warn('Document details fetch notice:', err);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleDownloadReport = async (report) => {
    const docId = report.documentId || report.id;
    if (docId) {
      try {
        const res = await patientService.downloadDocument(docId, report.fileName || report.title);
        window.open(res.objectUrl, '_blank');
      } catch (err) {
        alert(err.message || 'Failed to download document.');
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!reportToDelete) return;
    const docId = reportToDelete.documentId || reportToDelete.id;
    if (!docId) return;

    setDeleteError('');
    setIsDeleting(true);
    try {
      await deleteDocument(docId);
      const deletedTitle = reportToDelete.title;
      if (selectedReport && (selectedReport.documentId === reportToDelete.documentId || selectedReport.id === reportToDelete.id)) {
        setSelectedReport(null);
      }
      setReportToDelete(null);
      setUploadSuccess(`Document "${deletedTitle}" deleted from records.`);
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete document. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    const allowed = ['pdf', 'jpg', 'jpeg', 'png'];
    const ext = file.name.split('.').pop().toLowerCase();
    if (!allowed.includes(ext)) {
      setUploadError('Invalid format. Allowed formats: .pdf, .jpg, .jpeg, .png');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size exceeds the 5 MB limit. Please select a smaller file.');
      return;
    }

    setUploadForm((prev) => ({
      ...prev,
      file,
      documentName: prev.documentName || file.name.replace(/\.[^/.]+$/, '')
    }));
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setUploadError('');
    setUploadSuccess('');

    if (hasProfile === false) {
      setUploadError('Patient profile is required before uploading documents. Please complete your profile.');
      return;
    }

    if (!uploadForm.file) {
      setUploadError('Please select a file to upload.');
      return;
    }

    if (!uploadForm.documentName.trim()) {
      setUploadError('Please enter a document name.');
      return;
    }

    setIsUploading(true);
    try {
      const form = new FormData();
      form.append('documentName', uploadForm.documentName.trim());
      form.append('documentType', uploadForm.documentType); // Clinical, Surgical, Prescription, Report
      form.append('documentSource', uploadForm.documentSource); // Present, Past
      form.append('file', uploadForm.file); // Key MUST be "file"

      await uploadDocument(form);
      setUploadSuccess(`Document "${uploadForm.documentName}" uploaded successfully!`);
      setIsUploadModalOpen(false);
      setUploadForm({
        documentName: '',
        documentType: 'Report',
        documentSource: 'Present',
        file: null
      });
    } catch (err) {
      setUploadError(err.message || 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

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
          <p className="text-sm text-slate-500 mt-0.5">
            Access verified lab results, clinical scans, and previous medical documentation.
          </p>
        </div>

        {/* Search, Filter & Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => fetchDocuments({ force: true })}
            disabled={isLoadingDocuments}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-teal-700 text-xs font-bold font-mono uppercase tracking-wider transition-all shadow-2xs cursor-pointer disabled:opacity-50"
            title="Refresh Documents"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-teal-600 ${isLoadingDocuments ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-white font-bold font-mono uppercase text-xs tracking-wider transition-all shadow-md cursor-pointer"
            style={{ background: PRIMARY }}
            onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
            onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
          >
            <Plus className="w-4 h-4" />
            <span>Upload Document</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-300 hover:bg-teal-50/50 text-xs font-bold font-mono uppercase tracking-wider transition-all shadow-2xs cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-teal-600" />
            <span>Home</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        <div className="flex overflow-x-auto max-w-full pb-1 scrollbar-none items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
          {reportTypes.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className="px-3 py-1.5 text-[10px] sm:text-[10.5px] font-mono font-bold rounded-xl uppercase tracking-wide whitespace-nowrap transition-all cursor-pointer border"
              style={
                selectedType === type
                  ? { background: PRIMARY, color: 'white', borderColor: PRIMARY }
                  : { background: 'white', color: '#64748b', borderColor: '#e2e8f0' }
              }
            >
              {type}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search records or tests..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs font-medium border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>
      </div>

      {/* Profile Warning */}
      {hasProfile === false && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <strong className="block text-sm font-bold text-amber-950 mb-0.5">Profile Required to Upload Records</strong>
            Please create your patient profile before uploading medical reports or clinical records.
          </div>
          <button
            onClick={() => setActiveTab('profile')}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs uppercase tracking-wide shrink-0 transition-colors cursor-pointer"
          >
            Complete Profile Now →
          </button>
        </div>
      )}

      {/* Success Alert */}
      {uploadSuccess && (
        <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
            <span>{uploadSuccess}</span>
          </div>
          <button onClick={() => setUploadSuccess('')} className="text-teal-600 hover:text-teal-800 text-xs font-bold cursor-pointer">Dismiss</button>
        </div>
      )}

      {/* Error Alert */}
      {documentsError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <strong className="block text-sm font-bold text-rose-950 mb-0.5">Medical Records API Notice</strong>
              <span>{documentsError}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => fetchDocuments({ force: true })}
            className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider shrink-0 cursor-pointer transition-colors shadow-xs"
          >
            Retry Fetch
          </button>
        </div>
      )}

      {/* Reports Grid, Loading or Empty State */}
      {isLoadingDocuments && allReports.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center space-y-3">
          <div className="w-9 h-9 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono font-bold text-teal-800 uppercase tracking-wider">
            Loading medical records from EHR...
          </p>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center space-y-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
            style={{ background: `${PRIMARY}12` }}
          >
            <FileSpreadsheet className="w-8 h-8" style={{ color: PRIMARY }} />
          </div>
          <div>
            <h3 className="text-lg font-extrabold uppercase tracking-tight text-slate-900">
              No {selectedType === 'All' ? '' : selectedType} Records Found
            </h3>
            <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto">
              {searchTerm
                ? `No documents matched your search term "${searchTerm}".`
                : 'You have not uploaded any medical documents or test records yet.'}
            </p>
          </div>
          <div className="pt-2">
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="px-6 py-2.5 rounded-full text-white font-mono font-bold text-[10.5px] uppercase tracking-wider inline-flex items-center gap-2 shadow-sm cursor-pointer"
              style={{ background: PRIMARY }}
              onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
              onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
            >
              <Upload className="w-4 h-4" /> Upload First Document
            </button>
          </div>
        </div>
      ) : (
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
                {report.status && (
                  <span className="text-[9.5px] font-mono font-extrabold uppercase px-2 py-0.5 rounded-full" style={{ color: '#059669', background: '#05966912' }}>
                    {report.status}
                  </span>
                )}
              </div>

              <div className="flex items-start gap-3 mb-3">
                <div
                  className="p-2.5 rounded-xl shrink-0"
                  style={{ background: `${PRIMARY}12` }}
                >
                  <FileSpreadsheet className="w-5 h-5" style={{ color: PRIMARY }} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm text-slate-900 leading-snug truncate">{report.title}</h3>
                  {(report.department || report.doctor) && (
                    <p className="text-xs font-semibold mt-0.5 truncate" style={{ color: PRIMARY }}>
                      {[report.department, report.doctor].filter(Boolean).join(' • ')}
                    </p>
                  )}
                </div>
              </div>

              {report.summary && (
                <p className="text-[11px] text-slate-500 line-clamp-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 break-words">
                  {report.summary}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-mono truncate">
                {report.date ? `Date: ${report.date}` : (report.fileName ? report.fileName : '')}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleViewReportDetail(report)}
                  className="p-2 rounded-xl transition-colors cursor-pointer"
                  style={{ background: `${PRIMARY}12`, color: PRIMARY }}
                  title="View Detail"
                  onMouseEnter={e => e.currentTarget.style.background = `${PRIMARY}22`}
                  onMouseLeave={e => e.currentTarget.style.background = `${PRIMARY}12`}
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDownloadReport(report)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                  title="Download File"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError('');
                    setReportToDelete(report);
                  }}
                  className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                  title="Delete Document"
                  aria-label={`Delete ${report.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        </div>
      )}

      {/* Upload Document Modal */}
      {isUploadModalOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-lg w-full p-4 sm:p-8 shadow-2xl border border-slate-200/80 space-y-4 sm:space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold uppercase tracking-tight text-slate-900 text-sm sm:text-base truncate">Upload Medical Document</h3>
                  <p className="text-xs text-slate-400">PDF, JPG, PNG up to 5 MB</p>
                </div>
              </div>
              <button onClick={() => setIsUploadModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">
                  Document Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chest X-Ray / Pathology Report"
                  value={uploadForm.documentName}
                  onChange={(e) => setUploadForm({ ...uploadForm, documentName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">
                    Document Type *
                  </label>
                  <select
                    value={uploadForm.documentType}
                    onChange={(e) => setUploadForm({ ...uploadForm, documentType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-xs font-bold focus:outline-none"
                  >
                    <option value="Report">Report</option>
                    <option value="Clinical">Clinical</option>
                    <option value="Surgical">Surgical</option>
                    <option value="Prescription">Prescription</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">
                    Source
                  </label>
                  <select
                    value={uploadForm.documentSource}
                    onChange={(e) => setUploadForm({ ...uploadForm, documentSource: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-xs font-bold focus:outline-none"
                  >
                    <option value="Present">Present</option>
                    <option value="Past">Past</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] font-mono font-bold text-slate-700 uppercase tracking-[0.15em] mb-1.5">
                  Select File (.pdf, .jpg, .jpeg, .png, max 5 MB) *
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 sm:p-5 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    onChange={handleFileChange}
                    className="hidden"
                    id="modal-report-file-input"
                  />
                  <FileText className="w-7 h-7 text-teal-600 mx-auto mb-2" />
                  {uploadForm.file ? (
                    <div>
                      <p className="text-xs font-bold text-teal-900 break-all">{uploadForm.file.name}</p>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {(uploadForm.file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-bold text-slate-700">Click to choose a file</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">PDF, PNG, JPG up to 5 MB</p>
                    </div>
                  )}
                  <label
                    htmlFor="modal-report-file-input"
                    className="mt-3 inline-block px-4 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs cursor-pointer border border-teal-200/80 transition-colors"
                  >
                    {uploadForm.file ? 'Change File' : 'Browse Files'}
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="w-full sm:w-auto text-center px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading || !uploadForm.file}
                  className="w-full sm:w-auto justify-center px-6 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs uppercase tracking-wide flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isUploading ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      Upload to EHR
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </ModalPortal>
    )}

      {/* Detailed Modal */}
      {selectedReport && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-8 shadow-2xl border border-slate-200/80 max-h-[90vh] overflow-y-auto space-y-4 sm:space-y-6">
            <div className="flex justify-between items-start pb-4 border-b border-slate-100 gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-mono font-bold block" style={{ color: PRIMARY }}>
                  {selectedReport.id} • {selectedReport.type}
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1 uppercase tracking-tight truncate">
                  {selectedReport.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {[
                    selectedReport.doctor ? `Ordered by ${selectedReport.doctor}` : '',
                    selectedReport.department ? `(${selectedReport.department})` : '',
                    selectedReport.date ? `on ${selectedReport.date}` : '',
                  ].filter(Boolean).join(' ') || 'Verified medical record'}
                </p>
                {isLoadingDetail && (
                  <div className="mt-2 bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-200 text-teal-800 text-[11px] font-mono flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
                    Synchronizing complete document record from EHR...
                  </div>
                )}
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Results Table if present */}
            {selectedReport.results && selectedReport.results.length > 0 && (
              <div>
                <h4 className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.15em] text-slate-700 mb-3">
                  BIOMARKER & ANALYTE RESULTS
                </h4>
                <div className="overflow-x-auto -mx-1 px-1 rounded-xl border border-slate-200/70">
                  <table className="w-full min-w-[420px] text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-mono font-bold border-b border-slate-200/60 uppercase text-[9.5px]">
                      <tr>
                        <th className="p-3">Test Name</th>
                        <th className="p-3">Observed Value</th>
                        <th className="p-3">Reference Interval</th>
                        <th className="p-3">Flag</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-900 font-medium">
                      {selectedReport.results.map((res, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/60">
                          <td className="p-3 font-bold">{res.name}</td>
                          <td className="p-3 font-mono">{res.value}</td>
                          <td className="p-3 text-slate-400">{res.refRange}</td>
                          <td className="p-3">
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
            )}

            {/* Clinical Summary */}
            {selectedReport.summary ? (
              <div>
                <h4 className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.15em] text-slate-700 mb-2">
                  CLINICAL IMPRESSION & SUMMARY
                </h4>
                <p
                  className="text-xs sm:text-sm text-slate-700 p-3.5 sm:p-4 rounded-xl leading-relaxed border break-words"
                  style={{ background: `${PRIMARY}06`, borderColor: `${PRIMARY}20` }}
                >
                  {selectedReport.summary}
                </p>
              </div>
            ) : (
              <div>
                <h4 className="text-[10.5px] font-mono font-extrabold uppercase tracking-[0.15em] text-slate-700 mb-2">
                  DOCUMENT INFORMATION
                </h4>
                <p className="text-xs text-slate-500 p-3 rounded-xl border border-slate-100 bg-slate-50 italic">
                  {selectedReport.fileName ? `Attached file: ${selectedReport.fileName}` : 'Medical record stored in EHR.'}
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-3">
              <span className="text-[11px] text-slate-400 font-mono text-center sm:text-left">Digitally signed & verified</span>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError('');
                    setReportToDelete(selectedReport);
                  }}
                  className="w-full sm:w-auto justify-center bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 font-mono font-bold py-2.5 px-5 rounded-full text-[10.5px] uppercase tracking-[0.12em] flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" /> DELETE
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadReport(selectedReport)}
                  className="w-full sm:w-auto justify-center text-white font-mono font-bold py-2.5 px-6 rounded-full text-[10.5px] uppercase tracking-[0.12em] flex items-center gap-2 transition-colors cursor-pointer"
                  style={{ background: PRIMARY }}
                  onMouseEnter={e => e.currentTarget.style.background = PRIMARY_DARK}
                  onMouseLeave={e => e.currentTarget.style.background = PRIMARY}
                >
                  <Download className="w-4 h-4" /> DOWNLOAD FILE
                </button>
              </div>
            </div>
          </div>
        </div>
      </ModalPortal>
    )}

      {/* Delete Confirmation Modal */}
      {reportToDelete && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/45 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-7 shadow-2xl border border-slate-200/80 space-y-5">
            <div className="flex justify-between items-start gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-600 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold uppercase tracking-tight text-slate-900 text-sm sm:text-base">
                    Delete Document
                  </h3>
                  <p className="text-xs text-slate-400">This action cannot be undone</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!isDeleting) {
                    setReportToDelete(null);
                    setDeleteError('');
                  }
                }}
                disabled={isDeleting}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer shrink-0 disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {deleteError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[9.5px] font-mono font-bold px-2 py-0.5 rounded-md"
                  style={{ color: PRIMARY, background: `${PRIMARY}12` }}
                >
                  {reportToDelete.id}
                </span>
                <span className="text-[10px] font-mono text-slate-400">{reportToDelete.date}</span>
              </div>
              <p className="font-extrabold text-sm text-slate-900 break-words">{reportToDelete.title}</p>
              <p className="text-xs font-semibold" style={{ color: PRIMARY }}>
                {reportToDelete.documentType} • {reportToDelete.documentSource}
              </p>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to permanently remove this document from your medical records?
            </p>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setReportToDelete(null);
                  setDeleteError('');
                }}
                disabled={isDeleting}
                className="w-full sm:w-auto px-4 py-2.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-mono font-bold text-[10.5px] uppercase tracking-wide cursor-pointer transition-colors disabled:opacity-50 text-center"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-mono font-bold text-[10.5px] uppercase tracking-wide cursor-pointer transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-rose-200"
              >
                {isDeleting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Yes, Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </ModalPortal>
    )}
    </div>
  );
};

export default ViewReports;
