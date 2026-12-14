import React, { useState } from 'react';
import { PhoneCall, Mail, MapPin, Briefcase, Send, CheckCircle2, Clock } from 'lucide-react';
import { HOSPITAL_INFO } from '../../../constants/hospital';
import { useReduxPageState } from '../../../redux/moduleState.js';

const OPEN_ROLES = [
  { id: 'job-1', title: 'Staff Nurse — ICU & Critical Care', dept: 'Nursing', type: 'Full-Time · Shift Rotation', exp: '2+ Years' },
  { id: 'job-2', title: 'Consultant Cardiologist', dept: 'Cardiology', type: 'Full-Time · Consultant', exp: '5+ Years' },
  { id: 'job-3', title: 'Clinical Pharmacist', dept: 'Pharmacy', type: 'Full-Time · Day/Evening', exp: '1–4 Years' },
  { id: 'job-4', title: 'Front-Desk & OPD Coordinator', dept: 'Operations', type: 'Full-Time', exp: '1+ Year' },
];

export const ContactCareersSection = () => {
  const [inquiries, setInquiries] = useReduxPageState('landing', 'ContactCareers.inquiries', []);
  const [applications, setApplications] = useReduxPageState('landing', 'ContactCareers.applications', []);

  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', subject: 'General Inquiry', message: '' });
  const [contactSent, setContactSent] = useState(null);

  const [applyingRole, setApplyingRole] = useState(null);
  const [applicantForm, setApplicantForm] = useState({ fullName: '', email: '', phone: '', experience: '' });
  const [appliedMsg, setAppliedMsg] = useState('');

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.message.trim()) return;
    const refId = `INQ-${Math.floor(1000 + Math.random() * 9000)}`;
    setInquiries((prev) => [{ id: refId, ...contactForm, createdAt: new Date().toISOString() }, ...(prev || [])]);
    setContactSent(refId);
    setContactForm({ name: '', email: '', phone: '', subject: 'General Inquiry', message: '' });
  };

  const handleApplySubmit = (e) => {
    e.preventDefault();
    if (!applyingRole || !applicantForm.fullName.trim() || !applicantForm.email.trim()) return;
    const appId = `APP-${Math.floor(1000 + Math.random() * 9000)}`;
    setApplications((prev) => [
      { id: appId, role: applyingRole.title, ...applicantForm, submittedAt: new Date().toISOString() },
      ...(prev || []),
    ]);
    setAppliedMsg(`Application ${appId} submitted for ${applyingRole.title}.`);
    setApplyingRole(null);
    setApplicantForm({ fullName: '', email: '', phone: '', experience: '' });
  };

  return (
    <section
      id="contact"
      className="scroll-mt-20 py-14 sm:py-16 bg-gradient-to-b from-[#FAFBF8] via-[#F0FDFA] to-[#FAFBF8] text-slate-900 relative z-10 border-t border-teal-500/20"
    >
      <div id="careers" className="scroll-mt-20" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <div className="inline-block text-xs font-mono tracking-widest text-teal-700 font-bold uppercase mb-3 px-3 py-1 bg-teal-100/80 rounded-md border border-teal-300">
            CONNECT & CAREERS
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 uppercase">
            Contact Us & Hospital Careers
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Reach our 24/7 patient desk for inquiries, feedback, or explore clinical and operational career openings at LUNAR Hospitals.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Contact Form & Hospital Details */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-100">
                <div className="flex items-center gap-1.5 font-bold text-teal-800 mb-1">
                  <PhoneCall className="w-3.5 h-3.5" /> Helpline
                </div>
                <div className="text-slate-700 font-mono">{HOSPITAL_INFO.emergencyNumber}</div>
              </div>
              <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-100">
                <div className="flex items-center gap-1.5 font-bold text-teal-800 mb-1">
                  <Mail className="w-3.5 h-3.5" /> Email
                </div>
                <div className="text-slate-700 truncate">{HOSPITAL_INFO.email}</div>
              </div>
              <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-100">
                <div className="flex items-center gap-1.5 font-bold text-teal-800 mb-1">
                  <Clock className="w-3.5 h-3.5" /> Hours
                </div>
                <div className="text-slate-700">24/7 Emergency & OPD</div>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <MapPin className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <span>{HOSPITAL_INFO.location.address}</span>
            </div>

            {contactSent ? (
              <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
                <div className="text-sm font-bold text-emerald-900">Inquiry Received ({contactSent})</div>
                <p className="text-xs text-emerald-700">Our hospital helpdesk has logged your request ({(inquiries || []).length} total in session).</p>
                <button
                  type="button"
                  onClick={() => setContactSent(null)}
                  className="text-xs font-bold text-teal-800 underline cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="Your Full Name *"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="Email Address *"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    placeholder="Phone Number"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                  <select
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Billing & Insurance Desk">Billing & Insurance Desk</option>
                    <option value="International Patients">International Patients</option>
                    <option value="Feedback / Support">Feedback / Support</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  required
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="How can we assist you? *"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-teal-700 hover:bg-teal-800 text-white font-bold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>

          {/* Right: Careers Openings */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-teal-700" />
                <h3 className="text-base font-extrabold text-slate-900">Open Positions</h3>
              </div>
              <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                {OPEN_ROLES.length} Active Roles
              </span>
            </div>

            {appliedMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                {appliedMsg} ({(applications || []).length} submitted)
              </div>
            )}

            <div className="space-y-3">
              {OPEN_ROLES.map((role) => (
                <div
                  key={role.id}
                  className="p-4 rounded-xl border border-slate-200 hover:border-teal-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">{role.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {role.dept} · {role.type} · {role.exp}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setApplyingRole(role);
                      setAppliedMsg('');
                    }}
                    className="px-4 py-1.5 rounded-full bg-teal-50 hover:bg-teal-700 text-teal-800 hover:text-white border border-teal-200 text-xs font-bold transition-colors cursor-pointer shrink-0"
                  >
                    Apply Now
                  </button>
                </div>
              ))}
            </div>

            {applyingRole && (
              <form onSubmit={handleApplySubmit} className="p-4 rounded-xl bg-slate-50 border border-teal-200 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">Applying for: {applyingRole.title}</span>
                  <button type="button" onClick={() => setApplyingRole(null)} className="text-slate-500 hover:text-slate-800 font-semibold cursor-pointer">
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={applicantForm.fullName}
                    onChange={(e) => setApplicantForm({ ...applicantForm, fullName: e.target.value })}
                    placeholder="Full Name *"
                    className="px-3 py-2 rounded-lg border border-slate-200 bg-white"
                  />
                  <input
                    type="email"
                    required
                    value={applicantForm.email}
                    onChange={(e) => setApplicantForm({ ...applicantForm, email: e.target.value })}
                    placeholder="Email *"
                    className="px-3 py-2 rounded-lg border border-slate-200 bg-white"
                  />
                  <input
                    type="tel"
                    required
                    value={applicantForm.phone}
                    onChange={(e) => setApplicantForm({ ...applicantForm, phone: e.target.value })}
                    placeholder="Phone Number *"
                    className="px-3 py-2 rounded-lg border border-slate-200 bg-white"
                  />
                  <input
                    type="text"
                    value={applicantForm.experience}
                    onChange={(e) => setApplicantForm({ ...applicantForm, experience: e.target.value })}
                    placeholder="Years of Experience"
                    className="px-3 py-2 rounded-lg border border-slate-200 bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold cursor-pointer"
                >
                  Submit Application
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactCareersSection;
