import React, { useState } from 'react';
import { Search, ShieldCheck, KeyRound, Smartphone, Bell, HardDrive, CalendarClock, Plug, Server } from 'lucide-react';
import { useReduxPageState } from '../../../redux/moduleState.js';

// Static (dummy-data) Super Admin modules: Auth & Access Management and
// Platform Services from the requirements flowchart. No backend API exists
// for these yet; lists are held in Redux page state (superAdmin slice) and
// seeded below. Replace seeds with superAdmin* service calls when APIs arrive.

const badge = (text, kind = 'slate') => {
  const styles = {
    slate: 'bg-slate-100 text-slate-700',
    emerald: 'bg-emerald-100 text-emerald-800',
    amber: 'bg-amber-100 text-amber-800',
    rose: 'bg-rose-100 text-rose-800',
    teal: 'bg-teal-100 text-teal-800',
    sky: 'bg-sky-100 text-sky-800',
  };
  return <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block ${styles[kind] || styles.slate}`}>{text}</span>;
};

function StaticTable({ title, subtitle, badgeText, badgeClass, dataKey, seed, columns, searchKeys }) {
  const [rows] = useReduxPageState('superAdmin', `SuperAdminStatic.${dataKey}`, seed);
  const [searchQuery, setSearchQuery] = useState('');
  const filtered = (rows || []).filter((row) => {
    const q = searchQuery.toLowerCase().trim();
    return !q || searchKeys.some((k) => String(row[k] || '').toLowerCase().includes(q));
  });
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          <span className={`text-xs font-mono font-semibold px-2 py-0.5 rounded border ${badgeClass}`}>{badgeText}</span>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">Static demo data — API pending</span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={`Search ${title.toLowerCase()}...`} className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600" />
        </div>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                {columns.map((c) => <th key={c.label} className="py-3 px-4">{c.label}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 && <tr><td colSpan={columns.length} className="py-10 text-center text-slate-400">No records found.</td></tr>}
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                  {columns.map((c) => <td key={c.label} className="py-3.5 px-4 text-slate-700">{c.render ? c.render(row) : row[c.key]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const idCell = (key, subKey) => (row) => (
  <div>
    <div className="font-mono font-semibold text-slate-900">{row[key]}</div>
    {subKey && row[subKey] && <div className="text-[10px] text-slate-400 mt-0.5">{row[subKey]}</div>}
  </div>
);

// ─── Authentication & Access Management ────────────────────────────────────
const MFA_ROWS = [
  { id: 'mfa-1', userName: 'System Administrator', role: 'Super Admin', method: 'Authenticator App', status: 'Enabled', lastVerified: 'Today, 08:15 AM' },
  { id: 'mfa-2', userName: 'Hospital Admin', role: 'Admin', method: 'SMS OTP', status: 'Enabled', lastVerified: 'Today, 09:02 AM' },
  { id: 'mfa-3', userName: 'Dr. Ananya Rao', role: 'Doctor', method: 'Not enrolled', status: 'Disabled', lastVerified: '—' },
  { id: 'mfa-4', userName: 'Farhan Ali', role: 'Pharmacist', method: 'Email OTP', status: 'Enabled', lastVerified: 'Yesterday, 04:40 PM' },
];
export const SuperAdminMfaView = () => (
  <StaticTable title="MFA / OTP" subtitle="Multi-factor authentication enrolment per user account." badgeText={`${MFA_ROWS.filter(r => r.status === 'Enabled').length} Enrolled`} badgeClass="bg-teal-50 text-teal-800 border-teal-200" dataKey="mfa" seed={MFA_ROWS} searchKeys={['userName', 'role', 'method', 'status']}
    columns={[
      { label: 'User', render: (r) => <span className="font-semibold text-slate-800">{r.userName}</span> },
      { label: 'Role', render: (r) => badge(r.role, 'sky') },
      { label: 'Method', key: 'method' },
      { label: 'Last Verified', key: 'lastVerified' },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'Enabled' ? 'emerald' : 'rose') },
    ]} />
);

const PERMISSION_ROWS = [
  { id: 'perm-1', role: 'Super Admin', module: 'Full system access', read: 'Yes', write: 'Yes', delete: 'Yes' },
  { id: 'perm-2', role: 'Admin', module: 'Patients, Doctors, Billing, Reports', read: 'Yes', write: 'Yes', delete: 'No' },
  { id: 'perm-3', role: 'Doctor', module: 'Own appointments, EMR, Prescriptions', read: 'Yes', write: 'Yes', delete: 'No' },
  { id: 'perm-4', role: 'Staff', module: 'OPD queue, Admissions, Tasks', read: 'Yes', write: 'Yes', delete: 'No' },
  { id: 'perm-5', role: 'Pharmacist', module: 'Dispensing, Inventory, Orders', read: 'Yes', write: 'Yes', delete: 'No' },
  { id: 'perm-6', role: 'Patient', module: 'Own profile, appointments, records', read: 'Yes', write: 'Limited', delete: 'No' },
];
export const SuperAdminPermissionsView = () => (
  <StaticTable title="Roles & Permissions" subtitle="Role-based access matrix across all portal modules." badgeText={`${PERMISSION_ROWS.length} Roles`} badgeClass="bg-purple-50 text-purple-800 border-purple-200" dataKey="permissions" seed={PERMISSION_ROWS} searchKeys={['role', 'module']}
    columns={[
      { label: 'Role', render: (r) => badge(r.role, 'sky') },
      { label: 'Modules Access', key: 'module' },
      { label: 'Read', render: (r) => badge(r.read, r.read === 'Yes' ? 'emerald' : 'amber') },
      { label: 'Write', render: (r) => badge(r.write, r.write === 'Yes' ? 'emerald' : 'amber') },
      { label: 'Delete', render: (r) => badge(r.delete, r.delete === 'Yes' ? 'rose' : 'slate') },
    ]} />
);

const SECURITY_ROWS = [
  { id: 'sec-1', event: 'Successful login — Super Admin', severity: 'Info', source: 'Web Portal', time: 'Today, 08:15 AM', action: 'No action needed' },
  { id: 'sec-2', event: 'Failed login x5 — Admin account locked 15 min', severity: 'Warning', source: 'Web Portal', time: 'Today, 07:52 AM', action: 'Account auto-unlocked' },
  { id: 'sec-3', event: 'Password changed — Pharmacist Farhan Ali', severity: 'Info', source: 'Pharmacist Portal', time: 'Yesterday, 03:18 PM', action: 'No action needed' },
  { id: 'sec-4', event: 'Unusual login location flagged', severity: 'Critical', source: 'Patient Portal', time: 'Yesterday, 11:04 PM', action: 'OTP re-verification sent' },
];
export const SuperAdminSecurityView = () => (
  <StaticTable title="Security Events" subtitle="Login attempts, lockouts and security alerts across all portals." badgeText={`${SECURITY_ROWS.length} Events (24h)`} badgeClass="bg-rose-50 text-rose-800 border-rose-200" dataKey="securityEvents" seed={SECURITY_ROWS} searchKeys={['event', 'severity', 'source']}
    columns={[
      { label: 'Event', render: (r) => <span className="font-semibold text-slate-800">{r.event}</span> },
      { label: 'Severity', render: (r) => badge(r.severity, r.severity === 'Critical' ? 'rose' : r.severity === 'Warning' ? 'amber' : 'sky') },
      { label: 'Source', key: 'source' },
      { label: 'Time', key: 'time' },
      { label: 'Action Taken', key: 'action' },
    ]} />
);

// ─── Administration & Control Panel extras ─────────────────────────────────
const SETTINGS_ROWS = [
  { id: 'set-1', setting: 'Hospital Name', value: 'LUNAR Hospitals', category: 'General', updatedBy: 'Super Admin' },
  { id: 'set-2', setting: 'Appointment Slot Duration', value: '15 minutes', category: 'OPD', updatedBy: 'Admin' },
  { id: 'set-3', setting: 'Session Timeout', value: '30 minutes', category: 'Security', updatedBy: 'Super Admin' },
  { id: 'set-4', setting: 'Invoice Prefix', value: 'INV-2025-', category: 'Billing', updatedBy: 'Admin' },
];
export const SuperAdminSettingsView = () => (
  <StaticTable title="System Settings" subtitle="Hospital-wide configuration keys and values." badgeText={`${SETTINGS_ROWS.length} Settings`} badgeClass="bg-slate-100 text-slate-800 border-slate-300" dataKey="systemSettings" seed={SETTINGS_ROWS} searchKeys={['setting', 'category', 'updatedBy']}
    columns={[
      { label: 'Setting', render: (r) => <span className="font-semibold text-slate-800">{r.setting}</span> },
      { label: 'Value', key: 'value' },
      { label: 'Category', render: (r) => badge(r.category, 'sky') },
      { label: 'Updated By', key: 'updatedBy' },
    ]} />
);

// ─── Platform Services ─────────────────────────────────────────────────────
const NOTIF_ROWS = [
  { id: 'ntf-1', channel: 'Notification Service', recipient: 'All Doctors', template: 'Appointment Reminder', status: 'Active', lastSent: 'Today, 08:00 AM' },
  { id: 'ntf-2', channel: 'Email Service', recipient: 'Patients (reports ready)', template: 'Lab Report Ready', status: 'Active', lastSent: 'Today, 09:30 AM' },
  { id: 'ntf-3', channel: 'SMS / OTP Service', recipient: 'Login OTP', template: 'OTP Verification', status: 'Active', lastSent: 'Today, 09:41 AM' },
  { id: 'ntf-4', channel: 'WhatsApp Service', recipient: 'Appointment confirmations', template: 'Booking Confirmed', status: 'Config Pending', lastSent: '—' },
];
export const SuperAdminNotificationsView = () => (
  <StaticTable title="Platform Notifications" subtitle="Notification, Email, SMS/OTP and WhatsApp service status." badgeText={`${NOTIF_ROWS.length} Channels`} badgeClass="bg-teal-50 text-teal-800 border-teal-200" dataKey="notificationsSvc" seed={NOTIF_ROWS} searchKeys={['channel', 'recipient', 'template', 'status']}
    columns={[
      { label: 'Service', render: (r) => <span className="font-semibold text-slate-800">{r.channel}</span> },
      { label: 'Recipient', key: 'recipient' },
      { label: 'Template', key: 'template' },
      { label: 'Last Sent', key: 'lastSent' },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'Active' ? 'emerald' : 'amber') },
    ]} />
);

const FILE_ROWS = [
  { id: 'fil-1', fileId: 'FILE-9001', name: 'discharge-arjun-singh.pdf', bucket: 'medical-records', size: '412 KB', uploadedBy: 'Doctor Portal', uploadedAt: '07 Dec 2025' },
  { id: 'fil-2', fileId: 'FILE-9002', name: 'lab-report-cbc-priya.pdf', bucket: 'lab-reports', size: '188 KB', uploadedBy: 'Laboratory', uploadedAt: '08 Dec 2025' },
  { id: 'fil-3', fileId: 'FILE-9003', name: 'hospital-logo.png', bucket: 'branding', size: '64 KB', uploadedBy: 'Super Admin', uploadedAt: '01 Dec 2025' },
];
export const SuperAdminFilesView = () => (
  <StaticTable title="File Storage" subtitle="Object storage buckets for records, reports and uploads." badgeText={`${FILE_ROWS.length} Files (sample)`} badgeClass="bg-sky-50 text-sky-800 border-sky-200" dataKey="filesSvc" seed={FILE_ROWS} searchKeys={['fileId', 'name', 'bucket']}
    columns={[
      { label: 'File ID', render: idCell('fileId', 'name') },
      { label: 'Bucket', render: (r) => badge(r.bucket, 'sky') },
      { label: 'Size', key: 'size' },
      { label: 'Uploaded By', key: 'uploadedBy' },
      { label: 'Uploaded', key: 'uploadedAt' },
    ]} />
);

const JOB_ROWS = [
  { id: 'job-1', jobName: 'Daily appointment reminders', schedule: 'Cron — 08:00 AM daily', lastRun: 'Today, 08:00 AM', status: 'Success' },
  { id: 'job-2', jobName: 'Low-stock alert scan (Pharmacy)', schedule: 'Cron — every 6 hours', lastRun: 'Today, 06:00 AM', status: 'Success' },
  { id: 'job-3', jobName: 'Nightly database backup', schedule: 'Cron — 02:00 AM daily', lastRun: 'Today, 02:00 AM', status: 'Success' },
  { id: 'job-4', jobName: 'Expired invoice reconciliation', schedule: 'Cron — weekly (Sun)', lastRun: 'Last Sunday', status: 'Pending' },
];
export const SuperAdminSchedulerView = () => (
  <StaticTable title="Scheduler / Background Jobs" subtitle="Scheduled jobs, reminders and nightly maintenance tasks." badgeText={`${JOB_ROWS.length} Jobs`} badgeClass="bg-amber-50 text-amber-800 border-amber-200" dataKey="schedulerJobs" seed={JOB_ROWS} searchKeys={['jobName', 'schedule', 'status']}
    columns={[
      { label: 'Job', render: (r) => <span className="font-semibold text-slate-800">{r.jobName}</span> },
      { label: 'Schedule', key: 'schedule' },
      { label: 'Last Run', key: 'lastRun' },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'Success' ? 'emerald' : 'amber') },
    ]} />
);

const INTEGRATION_ROWS = [
  { id: 'int-1', name: 'Payment Gateway (Razorpay)', category: 'Payments', status: 'Config Pending', environment: 'Test mode' },
  { id: 'int-2', name: 'SMS Provider (MSG91)', category: 'SMS / OTP', status: 'Config Pending', environment: '—' },
  { id: 'int-3', name: 'Email Service (SMTP)', category: 'Email', status: 'Config Pending', environment: '—' },
  { id: 'int-4', name: 'WhatsApp Business API', category: 'WhatsApp', status: 'Config Pending', environment: '—' },
  { id: 'int-5', name: 'Insurance TPA Portal', category: 'Insurance / TPA', status: 'Manual Process', environment: '—' },
];
export const SuperAdminIntegrationsView = () => (
  <StaticTable title="External Integrations" subtitle="Third-party gateways and government / device integrations." badgeText={`${INTEGRATION_ROWS.length} Integrations`} badgeClass="bg-purple-50 text-purple-800 border-purple-200" dataKey="integrationsSvc" seed={INTEGRATION_ROWS} searchKeys={['name', 'category', 'status']}
    columns={[
      { label: 'Integration', render: (r) => <span className="font-semibold text-slate-800">{r.name}</span> },
      { label: 'Category', render: (r) => badge(r.category, 'sky') },
      { label: 'Environment', key: 'environment' },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'Config Pending' ? 'amber' : 'slate') },
    ]} />
);

export const SUPERADMIN_STATIC_NAV = [
  { id: 'mfa', label: 'MFA / OTP', icon: Smartphone },
  { id: 'permissions', label: 'Roles & Permissions', icon: KeyRound },
  { id: 'security', label: 'Security Events', icon: ShieldCheck },
  { id: 'settings', label: 'System Settings', icon: Server },
  { id: 'notifications-svc', label: 'Notifications & Messaging', icon: Bell },
  { id: 'files-svc', label: 'File Storage', icon: HardDrive },
  { id: 'scheduler', label: 'Scheduler / Jobs', icon: CalendarClock },
  { id: 'integrations', label: 'Integrations & API Gateway', icon: Plug },
];
