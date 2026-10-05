import { daysAgo } from '../utils/date';

export const documents = [
  { id: 'DOC-501', name: 'PO-1041 Purchase Invoice.pdf', category: 'Purchase Invoice', type: 'PDF', date: daysAgo(6), size: '284 KB', uploadedBy: 'Koushik Maddi' },
  { id: 'DOC-502', name: 'PO-1040 Purchase Invoice.pdf', category: 'Purchase Invoice', type: 'PDF', date: daysAgo(5), size: '211 KB', uploadedBy: 'Koushik Maddi' },
  { id: 'DOC-503', name: 'Insulin Glargine Cold-Chain Certificate.pdf', category: 'Medicine Certificate', type: 'PDF', date: daysAgo(60), size: '412 KB', uploadedBy: 'Sanofi India Ltd.' },
  { id: 'DOC-504', name: 'Cipla Ltd. Supplier Agreement.docx', category: 'Supplier Document', type: 'DOCX', date: daysAgo(180), size: '98 KB', uploadedBy: 'Procurement Team' },
  { id: 'DOC-505', name: 'Controlled Substance Dispensing SOP.pdf', category: 'Pharmacy SOP', type: 'PDF', date: daysAgo(90), size: '156 KB', uploadedBy: 'Pharmacy Council' },
  { id: 'DOC-506', name: 'Cold Storage Compliance Checklist.xlsx', category: 'Compliance Document', type: 'XLSX', date: daysAgo(30), size: '44 KB', uploadedBy: 'Koushik Maddi' },
  { id: 'DOC-507', name: 'Q3 Narcotics Audit Report.pdf', category: 'Compliance Document', type: 'PDF', date: daysAgo(45), size: '332 KB', uploadedBy: 'Compliance Officer' },
  { id: 'DOC-508', name: 'Batch Recall Notice - SAL-2350.pdf', category: 'Supplier Document', type: 'PDF', date: daysAgo(15), size: '120 KB', uploadedBy: 'Cipla Ltd.' },
];
