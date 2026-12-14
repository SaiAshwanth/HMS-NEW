// Static demo data for Admin modules whose backend APIs do not exist yet.
// When the backend provides each endpoint, load it in AdminContext instead
// of importing from here (see docs/backend-api-requirements.md).

export const STATIC_LAB_ORDERS = [
  { id: 'lab-1', orderNumber: 'LAB-2401', testName: 'Complete Blood Count (CBC)', category: 'Hematology', sampleType: 'Blood', patientName: 'Priya Sharma', patientId: 'PAT-1042', doctorName: 'Dr. Ananya Rao', priority: 'Routine', status: 'Completed', result: 'Hb 12.4 g/dL, WBC 6,800 — within normal range' },
  { id: 'lab-2', orderNumber: 'LAB-2402', testName: 'HbA1c (Glycated Hemoglobin)', category: 'Biochemistry', sampleType: 'Blood', patientName: 'Ramesh Kumar', patientId: 'PAT-1087', doctorName: 'Dr. Vikram Mehta', priority: 'Routine', status: 'Completed', result: 'HbA1c 6.8% — diabetic range, review advised' },
  { id: 'lab-3', orderNumber: 'LAB-2403', testName: 'Serum Creatinine & Urea', category: 'Biochemistry', sampleType: 'Blood', patientName: 'Sunita Patel', patientId: 'PAT-1103', doctorName: 'Dr. Kavitha Nair', priority: 'Urgent', status: 'In Progress', result: 'Sample received, analysis in progress' },
  { id: 'lab-4', orderNumber: 'LAB-2404', testName: 'Lipid Profile', category: 'Biochemistry', sampleType: 'Fasting Blood', patientName: 'Arjun Singh', patientId: 'PAT-1119', doctorName: 'Dr. Ananya Rao', priority: 'Routine', status: 'Sample Collected', result: 'Awaiting laboratory analysis' },
  { id: 'lab-5', orderNumber: 'LAB-2405', testName: 'Dengue NS1 Antigen', category: 'Serology', sampleType: 'Blood', patientName: 'Kavya Reddy', patientId: 'PAT-1131', doctorName: 'Dr. Vikram Mehta', priority: 'STAT', status: 'Completed', result: 'NS1 Positive — dengue confirmed' },
  { id: 'lab-6', orderNumber: 'LAB-2406', testName: 'Urine Routine & Microscopy', category: 'Pathology', sampleType: 'Urine', patientName: 'Mohammed Faizan', patientId: 'PAT-1140', doctorName: 'Dr. Kavitha Nair', priority: 'Routine', status: 'Sample Collected', result: 'Awaiting laboratory analysis' },
];

export const STATIC_RADIOLOGY_ORDERS = [
  { id: 'rad-1', orderNumber: 'RAD-3101', modality: 'Chest X-Ray AP', priority: 'Routine', patientName: 'Priya Sharma', patientId: 'PAT-1042', doctorName: 'Dr. Ananya Rao', scanRoom: 'X-Ray Room 1', scheduledTime: 'Today, 10:30 AM', status: 'Report Ready', findings: 'No acute cardiopulmonary abnormality seen' },
  { id: 'rad-2', orderNumber: 'RAD-3102', modality: 'CT Abdomen with Contrast', priority: 'Urgent', patientName: 'Ramesh Kumar', patientId: 'PAT-1087', doctorName: 'Dr. Vikram Mehta', scanRoom: 'CT Suite A', scheduledTime: 'Today, 01:00 PM', status: 'Scheduled', findings: 'Awaiting scan and radiologist report' },
  { id: 'rad-3', orderNumber: 'RAD-3103', modality: 'MRI Brain (Plain)', priority: 'Routine', patientName: 'Sunita Patel', patientId: 'PAT-1103', doctorName: 'Dr. Kavitha Nair', scanRoom: 'MRI Suite 1', scheduledTime: 'Tomorrow, 09:00 AM', status: 'Scheduled', findings: 'Awaiting scan and radiologist report' },
  { id: 'rad-4', orderNumber: 'RAD-3104', modality: 'USG Whole Abdomen', priority: 'Routine', patientName: 'Arjun Singh', patientId: 'PAT-1119', doctorName: 'Dr. Ananya Rao', scanRoom: 'USG Room 2', scheduledTime: 'Today, 03:30 PM', status: 'Report Ready', findings: 'Mild fatty liver (Grade I), no focal lesion' },
  { id: 'rad-5', orderNumber: 'RAD-3105', modality: 'ECG — 12 Lead', priority: 'STAT', patientName: 'Kavya Reddy', patientId: 'PAT-1131', doctorName: 'Dr. Vikram Mehta', scanRoom: 'Cardiology Bay', scheduledTime: 'Immediate', status: 'Scheduled', findings: 'Awaiting tracing review' },
];

export const STATIC_PHARMACY_ITEMS = [
  { id: 'ph-1', code: 'MED-001', name: 'Paracetamol 650 mg', category: 'Analgesic', stock: 1240, unit: 'tablets', price: 42, expiryDate: 'Mar 2026', status: 'In Stock' },
  { id: 'ph-2', code: 'MED-014', name: 'Amoxicillin 500 mg', category: 'Antibiotic', stock: 86, unit: 'capsules', price: 180, expiryDate: 'Nov 2025', status: 'Low Stock' },
  { id: 'ph-3', code: 'MED-027', name: 'Metformin 850 mg', category: 'Antidiabetic', stock: 640, unit: 'tablets', price: 96, expiryDate: 'Aug 2026', status: 'In Stock' },
  { id: 'ph-4', code: 'MED-033', name: 'Insulin Glargine 100 IU/ml', category: 'Antidiabetic', stock: 34, unit: 'vials', price: 845, expiryDate: 'Jan 2026', status: 'Low Stock' },
  { id: 'ph-5', code: 'MED-041', name: 'ORS Electrolyte Powder', category: 'Fluid & Electrolytes', stock: 2100, unit: 'sachets', price: 24, expiryDate: 'Jun 2026', status: 'In Stock' },
  { id: 'ph-6', code: 'MED-058', name: 'Adrenaline 1 mg/ml Injection', category: 'Emergency', stock: 120, unit: 'ampoules', price: 65, expiryDate: 'Feb 2026', status: 'In Stock' },
];

export const STATIC_BILLING_RECORDS = [
  { id: 'inv-1', invoiceNumber: 'INV-2025-001', patientName: 'Priya Sharma', patientId: 'PAT-1042', department: 'General Medicine', date: '08 Dec 2025', amount: 2850, paidAmount: 2850, paymentMethod: 'UPI', status: 'Paid', services: 'OPD Consultation, CBC, Chest X-Ray' },
  { id: 'inv-2', invoiceNumber: 'INV-2025-002', patientName: 'Ramesh Kumar', patientId: 'PAT-1087', department: 'Cardiology', date: '08 Dec 2025', amount: 12400, paidAmount: 6200, paymentMethod: 'Card', status: 'Partially Paid', services: 'Consultation, ECG, Lipid Profile' },
  { id: 'inv-3', invoiceNumber: 'INV-2025-003', patientName: 'Sunita Patel', patientId: 'PAT-1103', department: 'Neurology', date: '07 Dec 2025', amount: 9800, paidAmount: 0, paymentMethod: '—', status: 'Pending', services: 'MRI Brain, Consultation' },
  { id: 'inv-4', invoiceNumber: 'INV-2025-004', patientName: 'Arjun Singh', patientId: 'PAT-1119', department: 'General Surgery', date: '07 Dec 2025', amount: 45600, paidAmount: 45600, paymentMethod: 'Insurance / TPA', status: 'Paid', services: 'IPD Day Care, USG Abdomen, Medicines' },
  { id: 'inv-5', invoiceNumber: 'INV-2025-005', patientName: 'Kavya Reddy', patientId: 'PAT-1131', department: 'General Medicine', date: '06 Dec 2025', amount: 5200, paidAmount: 0, paymentMethod: '—', status: 'Pending', services: 'Dengue NS1, IV Fluids, Consultation' },
];

export const STATIC_INVENTORY_ITEMS = [
  { id: 'inv-item-1', itemCode: 'SKU-101', itemName: 'Sterile Examination Gloves (Box of 100)', category: 'Consumables', currentStock: 340, unit: 'boxes', minThreshold: 100, supplier: 'MedSupply India', status: 'In Stock' },
  { id: 'inv-item-2', itemCode: 'SKU-118', itemName: 'Surgical Mask N95', category: 'PPE', currentStock: 42, unit: 'pieces', minThreshold: 200, supplier: 'SafeMed Traders', status: 'Low Stock' },
  { id: 'inv-item-3', itemCode: 'SKU-204', itemName: 'IV Cannula 22G', category: 'Infusion', currentStock: 860, unit: 'pieces', minThreshold: 300, supplier: 'MedSupply India', status: 'In Stock' },
  { id: 'inv-item-4', itemCode: 'SKU-312', itemName: 'Syringe Disposable 5 ml', category: 'Consumables', currentStock: 1500, unit: 'pieces', minThreshold: 500, supplier: 'Apollo Distributors', status: 'In Stock' },
  { id: 'inv-item-5', itemCode: 'SKU-427', itemName: 'Oxygen Cylinder (Refill)', category: 'Medical Gas', currentStock: 18, unit: 'cylinders', minThreshold: 25, supplier: 'GasPoint Services', status: 'Low Stock' },
];

export const STATIC_EMERGENCY_CASES = [
  { id: 'emg-1', caseId: 'EMG-501', patientName: 'Ramesh Kumar', patientId: 'PAT-1087', complaint: 'Chest pain, sweating — suspected ACS', triage: 'Red', department: 'Emergency / Casualty', doctor: 'Dr. Vikram Mehta', arrivedAt: 'Today, 09:12 AM', status: 'In Treatment' },
  { id: 'emg-2', caseId: 'EMG-502', patientName: 'Kavya Reddy', patientId: 'PAT-1131', complaint: 'High fever 103°F, body ache', triage: 'Yellow', department: 'Emergency / Casualty', doctor: 'Dr. Ananya Rao', arrivedAt: 'Today, 10:05 AM', status: 'Under Observation' },
  { id: 'emg-3', caseId: 'EMG-503', patientName: 'Arjun Singh', patientId: 'PAT-1119', complaint: 'Accident — left forearm fracture', triage: 'Yellow', department: 'Orthopedics', doctor: 'Dr. Kavitha Nair', arrivedAt: 'Yesterday, 06:40 PM', status: 'Admitted' },
];

export const STATIC_OPERATION_THEATRE = [
  { id: 'ot-1', surgeryId: 'OT-201', procedure: 'Laparoscopic Appendectomy', patientName: 'Arjun Singh', patientId: 'PAT-1119', surgeon: 'Dr. Kavitha Nair', anaesthetist: 'Dr. Suresh Iyer', theatre: 'OT-1', scheduledAt: 'Today, 11:00 AM', status: 'Scheduled' },
  { id: 'ot-2', surgeryId: 'OT-202', procedure: 'Total Knee Replacement (Left)', patientName: 'Sunita Patel', patientId: 'PAT-1103', surgeon: 'Dr. Vikram Mehta', anaesthetist: 'Dr. Suresh Iyer', theatre: 'OT-2', scheduledAt: 'Today, 02:00 PM', status: 'In Progress' },
  { id: 'ot-3', surgeryId: 'OT-203', procedure: 'Hernia Repair (Inguinal)', patientName: 'Ramesh Kumar', patientId: 'PAT-1087', surgeon: 'Dr. Kavitha Nair', anaesthetist: 'Dr. Meera Pillai', theatre: 'OT-1', scheduledAt: 'Tomorrow, 09:30 AM', status: 'Scheduled' },
];

export const STATIC_BLOOD_BANK = [
  { id: 'bb-1', bloodGroup: 'A+', unitsAvailable: 24, unitsReserved: 3, criticalLevel: 10 },
  { id: 'bb-2', bloodGroup: 'A−', unitsAvailable: 8, unitsReserved: 1, criticalLevel: 6 },
  { id: 'bb-3', bloodGroup: 'B+', unitsAvailable: 31, unitsReserved: 5, criticalLevel: 12 },
  { id: 'bb-4', bloodGroup: 'B−', unitsAvailable: 5, unitsReserved: 2, criticalLevel: 6 },
  { id: 'bb-5', bloodGroup: 'O+', unitsAvailable: 42, unitsReserved: 7, criticalLevel: 15 },
  { id: 'bb-6', bloodGroup: 'O−', unitsAvailable: 11, unitsReserved: 0, criticalLevel: 8 },
  { id: 'bb-7', bloodGroup: 'AB+', unitsAvailable: 9, unitsReserved: 1, criticalLevel: 6 },
  { id: 'bb-8', bloodGroup: 'AB−', unitsAvailable: 3, unitsReserved: 0, criticalLevel: 4 },
];

export const STATIC_INSURANCE_CLAIMS = [
  { id: 'ins-1', claimId: 'CLM-901', patientName: 'Arjun Singh', patientId: 'PAT-1119', insurer: 'Star Health', policyNo: 'P-884210', amount: 45600, status: 'Submitted' },
  { id: 'ins-2', claimId: 'CLM-902', patientName: 'Priya Sharma', patientId: 'PAT-1042', insurer: 'ICICI Lombard', policyNo: 'P-772310', amount: 12800, status: 'Approved' },
  { id: 'ins-3', claimId: 'CLM-903', patientName: 'Ramesh Kumar', patientId: 'PAT-1087', insurer: 'HDFC Ergo', policyNo: 'P-665908', amount: 84200, status: 'Under Review' },
];

export const STATIC_HR_EMPLOYEES = [
  { id: 'hr-1', empId: 'EMP-201', name: 'Ananya Rao', role: 'Doctor — General Medicine', department: 'Internal Medicine', phone: '+91 98480 22110', status: 'Active' },
  { id: 'hr-2', empId: 'EMP-214', name: 'Vikram Mehta', role: 'Doctor — Cardiology', department: 'Cardiology', phone: '+91 98481 33742', status: 'Active' },
  { id: 'hr-3', empId: 'EMP-228', name: 'Divya Thomas', role: 'Staff Nurse', department: 'Nursing', phone: '+91 98482 90415', status: 'Active' },
  { id: 'hr-4', empId: 'EMP-231', name: 'Sandeep Verma', role: 'Lab Technician', department: 'Laboratory', phone: '+91 98483 61820', status: 'On Leave' },
  { id: 'hr-5', empId: 'EMP-244', name: 'Farhan Ali', role: 'Pharmacist', department: 'Pharmacy', phone: '+91 98484 77305', status: 'Active' },
];

export const STATIC_AMBULANCE_TRIPS = [
  { id: 'amb-1', tripId: 'AMB-77', vehicle: 'AP 09 AB 4521', driver: 'K. Raju', patientName: 'Emergency pickup — Kavya Reddy', from: 'Home pickup', to: 'LUNAR Hospitals ER', status: 'En Route', time: 'Today, 10:22 AM' },
  { id: 'amb-2', tripId: 'AMB-78', vehicle: 'AP 09 CD 1187', driver: 'M. Suresh', patientName: 'Inter-facility transfer referral', from: 'LUNAR Hospitals', to: 'Yashoda Hospitals', status: 'Completed', time: 'Yesterday, 04:15 PM' },
  { id: 'amb-3', tripId: 'AMB-79', vehicle: 'AP 09 AB 4521', driver: 'K. Raju', patientName: 'Standby — event coverage', from: 'LUNAR Hospitals', to: '—', status: 'Available', time: '—' },
];

export const STATIC_ASSETS = [
  { id: 'ast-1', assetId: 'AST-101', name: 'ECG Machine (12-Lead)', category: 'Cardiology Equipment', location: 'Cardiology Bay', condition: 'Working', lastService: '12 Nov 2025' },
  { id: 'ast-2', assetId: 'AST-102', name: 'Ventilator — Hamilton C1', category: 'ICU Equipment', location: 'ICU Bed 4', condition: 'Working', lastService: '28 Oct 2025' },
  { id: 'ast-3', assetId: 'AST-103', name: 'Autoclave Sterilizer', category: 'CSSD', location: 'OT Complex', condition: 'Under Maintenance', lastService: '02 Dec 2025' },
  { id: 'ast-4', assetId: 'AST-104', name: 'Digital X-Ray Unit', category: 'Radiology', location: 'Radiology Dept', condition: 'Working', lastService: '19 Nov 2025' },
];

export const STATIC_HELPDESK_TICKETS = [
  { id: 'hd-1', ticketId: 'HD-301', subject: 'Printer not responding at OPD desk 2', category: 'IT Support', raisedBy: 'Staff — OPD', priority: 'Medium', status: 'Open' },
  { id: 'hd-2', ticketId: 'HD-302', subject: 'AC not cooling in Ward B-3', category: 'Maintenance', raisedBy: 'Nursing', priority: 'High', status: 'In Progress' },
  { id: 'hd-3', ticketId: 'HD-303', subject: 'New staff ID card request', category: 'Admin', raisedBy: 'HR', priority: 'Low', status: 'Resolved' },
];

export const STATIC_HOUSEKEEPING = [
  { id: 'hk-1', taskId: 'HK-401', area: 'Ward B — Room 302', task: 'Terminal cleaning', assignedTo: 'Housekeeping Team A', status: 'Pending', scheduledAt: 'Today, 12:00 PM' },
  { id: 'hk-2', taskId: 'HK-402', area: 'Emergency Bay', task: 'Bio-medical waste collection', assignedTo: 'Housekeeping Team B', status: 'In Progress', scheduledAt: 'Today, 10:30 AM' },
  { id: 'hk-3', taskId: 'HK-403', area: 'OT Corridor', task: 'Deep cleaning', assignedTo: 'Housekeeping Team A', status: 'Completed', scheduledAt: 'Yesterday' },
];

export const STATIC_DOCUMENTS = [
  { id: 'doc-1', docId: 'DOC-601', title: 'Discharge Summary — Arjun Singh', type: 'Discharge', patientName: 'Arjun Singh', uploadedBy: 'Dr. Kavitha Nair', uploadedAt: '07 Dec 2025', size: '412 KB' },
  { id: 'doc-2', docId: 'DOC-602', title: 'Consent Form — Surgery', type: 'Consent', patientName: 'Sunita Patel', uploadedBy: 'OT Desk', uploadedAt: '08 Dec 2025', size: '96 KB' },
  { id: 'doc-3', docId: 'DOC-603', title: 'Insurance Pre-Auth Letter', type: 'Insurance', patientName: 'Ramesh Kumar', uploadedBy: 'TPA Desk', uploadedAt: '08 Dec 2025', size: '1.2 MB' },
];

export const STATIC_NURSING_SHIFTS = [
  { id: 'nur-1', shiftId: 'NUR-101', nurseName: 'Sister Divya Thomas', ward: 'ICU — Beds 1–6', shift: 'Morning (07:00–15:00)', assignedPatients: 4, pendingTasks: 2, status: 'On Duty' },
  { id: 'nur-2', shiftId: 'NUR-102', nurseName: 'Sister Meenakshi Nair', ward: 'General Ward A', shift: 'Morning (07:00–15:00)', assignedPatients: 8, pendingTasks: 3, status: 'On Duty' },
  { id: 'nur-3', shiftId: 'NUR-103', nurseName: 'Brother Karthik Rao', ward: 'Emergency / Casualty', shift: 'Evening (15:00–23:00)', assignedPatients: 5, pendingTasks: 1, status: 'Scheduled' },
  { id: 'nur-4', shiftId: 'NUR-104', nurseName: 'Sister Grace Mathew', ward: 'Surgical Ward B', shift: 'Night (23:00–07:00)', assignedPatients: 6, pendingTasks: 0, status: 'Scheduled' },
];

export const STATIC_DISCHARGE_CASES = [
  { id: 'dis-1', dischargeId: 'DIS-801', patientName: 'Arjun Singh', patientId: 'PAT-1119', wardBed: 'Ward B — Bed 12', doctor: 'Dr. Kavitha Nair', billingStatus: 'Cleared', summaryStatus: 'Signed', scheduledAt: 'Today, 02:00 PM', status: 'Ready for Discharge' },
  { id: 'dis-2', dischargeId: 'DIS-802', patientName: 'Priya Sharma', patientId: 'PAT-1042', wardBed: 'Ward A — Bed 04', doctor: 'Dr. Ananya Rao', billingStatus: 'Pending TPA', summaryStatus: 'Draft', scheduledAt: 'Today, 05:30 PM', status: 'Pending Clearance' },
  { id: 'dis-3', dischargeId: 'DIS-803', patientName: 'Mohammed Faizan', patientId: 'PAT-1140', wardBed: 'Ward A — Bed 09', doctor: 'Dr. Vikram Mehta', billingStatus: 'Cleared', summaryStatus: 'Signed', scheduledAt: 'Yesterday, 04:00 PM', status: 'Discharged' },
];

export const STATIC_MORTUARY_RECORDS = [
  { id: 'mor-1', recordId: 'MOR-011', deceasedName: 'Unclaimed Case #14', chamber: 'Cold Chamber A-02', dateTime: '06 Dec 2025, 11:20 PM', certifyingDoctor: 'Dr. Vikram Mehta', nocStatus: 'Police NOC Pending', status: 'In Custody' },
  { id: 'mor-2', recordId: 'MOR-012', deceasedName: 'Harishchandra Rao', chamber: 'Cold Chamber B-01', dateTime: '07 Dec 2025, 04:45 AM', certifyingDoctor: 'Dr. Ananya Rao', nocStatus: 'Cleared', status: 'Released to Family' },
];

export const STATIC_PAYROLL_RECORDS = [
  { id: 'pay-1', payrollId: 'PAY-2025-11-01', empId: 'EMP-201', name: 'Dr. Ananya Rao', department: 'Internal Medicine', payPeriod: 'Nov 2025', grossPay: 245000, deductions: 24500, netPay: 220500, status: 'Paid' },
  { id: 'pay-2', payrollId: 'PAY-2025-11-02', empId: 'EMP-214', name: 'Dr. Vikram Mehta', department: 'Cardiology', payPeriod: 'Nov 2025', grossPay: 310000, deductions: 31000, netPay: 279000, status: 'Paid' },
  { id: 'pay-3', payrollId: 'PAY-2025-11-03', empId: 'EMP-228', name: 'Divya Thomas', department: 'Nursing', payPeriod: 'Nov 2025', grossPay: 54000, deductions: 4200, netPay: 49800, status: 'Processed' },
  { id: 'pay-4', payrollId: 'PAY-2025-11-04', empId: 'EMP-244', name: 'Farhan Ali', department: 'Pharmacy', payPeriod: 'Nov 2025', grossPay: 48000, deductions: 3600, netPay: 44400, status: 'Pending Approval' },
];
