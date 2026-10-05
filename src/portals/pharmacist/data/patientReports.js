import { daysAgo } from '../utils/date';

// ===========================================================================
// DEMO DATA ONLY — sample patient reports for UI demonstration.
// The values below are illustrative and are NOT real patient results.
//
// To connect the real backend, replace the body of `getPatientReports` with
// an API call (e.g. axiosInstance.get(`/api/v1/patients/${patientId}/reports`))
// that returns objects in the same shape:
//
//   {
//     id, patientId, name, type ('Laboratory' | 'Radiology' | 'Diagnostic'),
//     date (ISO), status ('Verified' | 'Pending' | 'Unavailable'), source,
//     attachment: boolean,
//     fileUrl?: string, fileType?: 'pdf' | 'image'   // enables preview + download
//     details?:  [label, value][]                       // specimen / study details
//     results?:  { test, value, unit, range, flag? }[]  // lab values, flag 'High' | 'Low'
//     findings?: string[]                               // radiology / diagnostic findings
//     impression?: string
//     remarks?: string
//     reportedBy?: string
//   }
// ===========================================================================

const LAB = 'Central Laboratory';
const r = (test, value, unit, range, flag) => ({ test, value, unit, range, ...(flag ? { flag } : {}) });

// Report templates; each patient's report picks one and may override values.
const T = {
  cbc: (o = {}) => ({
    name: 'Complete Blood Count', type: 'Laboratory', source: LAB,
    details: [['Specimen', 'Whole blood (EDTA)'], ['Method', 'Automated haematology analyser']],
    results: o.results || [
      r('Haemoglobin', '13.8', 'g/dL', '13.0 – 17.0'),
      r('Total WBC count', '7,200', '/µL', '4,000 – 11,000'),
      r('Neutrophils', '62', '%', '40 – 70'),
      r('Lymphocytes', '30', '%', '20 – 40'),
      r('Platelet count', '2.6', 'lakh/µL', '1.5 – 4.0'),
    ],
    remarks: o.remarks || 'All parameters within reference range.',
    reportedBy: 'Dr. Anitha Varma, Pathologist',
  }),
  lft: () => ({
    name: 'Liver Function Test', type: 'Laboratory', source: LAB,
    details: [['Specimen', 'Serum'], ['Method', 'Clinical chemistry analyser']],
    results: [
      r('Total bilirubin', '0.8', 'mg/dL', '0.3 – 1.2'),
      r('SGOT (AST)', '28', 'U/L', '< 40'),
      r('SGPT (ALT)', '32', 'U/L', '< 41'),
      r('Alkaline phosphatase', '88', 'U/L', '40 – 129'),
      r('Albumin', '4.2', 'g/dL', '3.5 – 5.2'),
    ],
    remarks: 'Liver function within normal limits.',
    reportedBy: 'Dr. Anitha Varma, Pathologist',
  }),
  rft: () => ({
    name: 'Renal Function Test', type: 'Laboratory', source: LAB,
    details: [['Specimen', 'Serum'], ['Method', 'Clinical chemistry analyser']],
    results: [
      r('Blood urea', '26', 'mg/dL', '17 – 43'),
      r('Serum creatinine', '0.9', 'mg/dL', '0.7 – 1.3'),
      r('Sodium', '139', 'mmol/L', '136 – 145'),
      r('Potassium', '4.3', 'mmol/L', '3.5 – 5.1'),
      r('eGFR', '92', 'mL/min/1.73m²', '> 90'),
    ],
    remarks: 'Renal function normal — no dose adjustment needed for renally cleared drugs.',
    reportedBy: 'Dr. Anitha Varma, Pathologist',
  }),
  glucose: () => ({
    name: 'Blood Glucose Report', type: 'Laboratory', source: LAB,
    details: [['Specimen', 'Plasma (fluoride)'], ['Method', 'Glucose oxidase']],
    results: [
      r('Fasting blood glucose', '112', 'mg/dL', '70 – 99', 'High'),
      r('Post-prandial blood glucose', '168', 'mg/dL', '< 140', 'High'),
    ],
    remarks: 'Fasting and post-prandial values above reference range.',
    reportedBy: 'Dr. Anitha Varma, Pathologist',
  }),
  hba1c: () => ({
    name: 'HbA1c', type: 'Laboratory', source: LAB,
    details: [['Specimen', 'Whole blood (EDTA)'], ['Method', 'HPLC']],
    results: [r('Glycated haemoglobin (HbA1c)', '8.4', '%', '< 5.7 (normal) · 5.7 – 6.4 (pre-diabetes)', 'High'), r('Estimated average glucose', '194', 'mg/dL', '—')],
    remarks: 'Poor glycaemic control over the last 3 months.',
    reportedBy: 'Dr. Anitha Varma, Pathologist',
  }),
  vitd: () => ({
    name: 'Vitamin D (25-OH)', type: 'Laboratory', source: LAB,
    details: [['Specimen', 'Serum'], ['Method', 'Chemiluminescence immunoassay']],
    results: [r('25-hydroxy vitamin D', '14', 'ng/mL', '30 – 100', 'Low')],
    remarks: 'Vitamin D deficiency.',
    reportedBy: 'Dr. Anitha Varma, Pathologist',
  }),
  lipid: () => ({
    name: 'Lipid Profile', type: 'Laboratory', source: LAB,
    details: [['Specimen', 'Serum (12 h fasting)'], ['Method', 'Enzymatic']],
    results: [
      r('Total cholesterol', '214', 'mg/dL', '< 200', 'High'),
      r('LDL cholesterol', '138', 'mg/dL', '< 100', 'High'),
      r('HDL cholesterol', '46', 'mg/dL', '> 40'),
      r('Triglycerides', '148', 'mg/dL', '< 150'),
    ],
    remarks: 'Borderline high total and LDL cholesterol.',
    reportedBy: 'Dr. Anitha Varma, Pathologist',
  }),
  chestXray: () => ({
    name: 'Chest X-Ray', type: 'Radiology', source: 'Radiology Department',
    details: [['Study', 'Chest radiograph'], ['View', 'PA, erect']],
    findings: [
      'Both lung fields are clear; no consolidation or effusion.',
      'Cardiac size within normal limits.',
      'Costophrenic angles are clear.',
      'Bony thorax appears normal.',
    ],
    impression: 'No active cardiopulmonary disease.',
    reportedBy: 'Dr. Rohit Malhotra, Radiologist',
  }),
  kneeXray: () => ({
    name: 'Knee X-Ray (Right)', type: 'Radiology', source: 'Radiology Department',
    details: [['Study', 'Right knee radiograph'], ['View', 'AP and lateral']],
    findings: ['Total knee prosthesis in place with satisfactory alignment.', 'No periprosthetic lucency or fracture.', 'Mild soft-tissue swelling, expected post-operatively.'],
    impression: 'Satisfactory post-operative appearance.',
    reportedBy: 'Dr. Rohit Malhotra, Radiologist',
  }),
  ecg: () => ({
    name: 'ECG Report', type: 'Diagnostic', source: 'Cardiology',
    details: [['Study', '12-lead resting ECG']],
    results: [r('Heart rate', '76', 'bpm', '60 – 100'), r('PR interval', '160', 'ms', '120 – 200'), r('QRS duration', '90', 'ms', '< 120'), r('QTc', '410', 'ms', '< 450')],
    impression: 'Normal sinus rhythm. No acute ST-T changes.',
    reportedBy: 'Dr. Meera Nair, Cardiologist',
  }),
  peakFlow: () => ({
    name: 'Peak Flow Test', type: 'Diagnostic', source: 'Pulmonology',
    details: [['Study', 'Peak expiratory flow rate (best of 3)']],
    results: [r('PEFR', '260', 'L/min', 'Predicted 410'), r('Percent of predicted', '63', '%', '> 80', 'Low')],
    impression: 'Moderate airflow obstruction, consistent with acute asthma.',
    reportedBy: 'Dr. Sanjay Kulkarni, Pulmonologist',
  }),
  pending: (name, type, source) => ({ name, type, source, remarks: 'Sample received — results awaited.' }),
};

const rep = (id, patientId, daysBack, status, attachment, body) => ({ id, patientId, date: daysAgo(daysBack), status, attachment, ...body });

export const patientReports = [
  // PT-1001 Arvind Rao — sinusitis, vitamin D deficiency
  rep('REP-9001', 'PT-1001', 1, 'Verified', true, T.cbc()),
  rep('REP-9002', 'PT-1001', 2, 'Verified', true, T.lft()),
  rep('REP-9003', 'PT-1001', 2, 'Verified', true, T.rft()),
  rep('REP-9004', 'PT-1001', 3, 'Verified', true, T.chestXray()),
  rep('REP-9005', 'PT-1001', 4, 'Verified', true, T.ecg()),
  rep('REP-9006', 'PT-1001', 4, 'Verified', false, T.glucose()),
  rep('REP-9007', 'PT-1001', 1, 'Verified', true, T.vitd()),
  // PT-1002 Lakshmi Menon — post-operative knee
  rep('REP-9011', 'PT-1002', 2, 'Verified', true, T.kneeXray()),
  rep('REP-9012', 'PT-1002', 2, 'Verified', true, T.rft()),
  // PT-1003 Farhan Sheikh — febrile neutropenia
  rep('REP-9021', 'PT-1003', 1, 'Verified', true, T.cbc({
    results: [
      r('Haemoglobin', '11.2', 'g/dL', '13.0 – 17.0', 'Low'),
      r('Total WBC count', '1,400', '/µL', '4,000 – 11,000', 'Low'),
      r('Absolute neutrophil count', '420', '/µL', '> 1,500', 'Low'),
      r('Platelet count', '1.1', 'lakh/µL', '1.5 – 4.0', 'Low'),
    ],
    remarks: 'Severe neutropenia. Clinician informed.',
  })),
  rep('REP-9022', 'PT-1003', 0, 'Pending', false, T.pending('Blood Culture & Sensitivity', 'Laboratory', 'Microbiology')),
  // PT-1004 Neha Joshi — type 2 diabetes
  rep('REP-9031', 'PT-1004', 3, 'Verified', true, T.hba1c()),
  rep('REP-9032', 'PT-1004', 3, 'Verified', true, T.glucose()),
  rep('REP-9033', 'PT-1004', 3, 'Verified', true, T.rft()),
  // PT-1005 Suresh Pillai — GERD
  rep('REP-9041', 'PT-1005', 2, 'Verified', true, T.cbc()),
  rep('REP-9042', 'PT-1005', 1, 'Unavailable', false, { name: 'Upper GI Endoscopy', type: 'Diagnostic', source: 'Gastroenterology', remarks: 'Procedure scheduled — report not yet available.' }),
  // PT-1006 Divya Krishnan — hypertension follow-up
  rep('REP-9051', 'PT-1006', 5, 'Verified', true, T.lipid()),
  rep('REP-9052', 'PT-1006', 5, 'Verified', true, T.ecg()),
  rep('REP-9053', 'PT-1006', 5, 'Verified', true, T.rft()),
  // PT-1007 Ramesh Iyer — tonsillitis
  rep('REP-9061', 'PT-1007', 1, 'Verified', true, T.cbc({
    results: [
      r('Haemoglobin', '14.6', 'g/dL', '13.0 – 17.0'),
      r('Total WBC count', '13,800', '/µL', '4,000 – 11,000', 'High'),
      r('Neutrophils', '78', '%', '40 – 70', 'High'),
      r('Platelet count', '2.9', 'lakh/µL', '1.5 – 4.0'),
    ],
    remarks: 'Neutrophilic leucocytosis, suggestive of bacterial infection.',
  })),
  rep('REP-9062', 'PT-1007', 0, 'Pending', false, T.pending('Throat Swab Culture', 'Laboratory', 'Microbiology')),
  // PT-1008 Kavya Reddy — acute asthma
  rep('REP-9071', 'PT-1008', 4, 'Verified', true, T.peakFlow()),
  rep('REP-9072', 'PT-1008', 4, 'Verified', true, T.chestXray()),
];

// Single swap point for the API. Returns the patient's reports, newest first.
export function getPatientReports(patientId) {
  return patientReports
    .filter((x) => x.patientId === patientId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}
