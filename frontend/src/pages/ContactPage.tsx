import React, { useState } from 'react';
import { Send, CheckCircle2, MessageSquare } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: 'Scheme Rule Discrepancy',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-xl flex items-center justify-center mx-auto">
          <MessageSquare className="w-7 h-7" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">Contact & Scheme Feedback</h1>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto">
          Report rule discrepancies, suggest new state welfare schemes, or seek guidance on official government portals.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Info Column */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">Official Helplines</h3>
            <p className="text-slate-600 leading-relaxed">
              For active application status or DBT payment queries, contact the respective authority:
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <strong className="block text-slate-900 font-semibold">National Scholarship Portal (NSP)</strong>
                <span className="text-slate-500">Helpline: 0120-6619540</span>
                <span className="block text-slate-500">Email: helpdesk@nsp.gov.in</span>
              </div>

              <div>
                <strong className="block text-slate-900 font-semibold">Karnataka State Scholarship Portal (SSP)</strong>
                <span className="text-slate-500">Helpline: 1902 / 080-35254757</span>
                <span className="block text-slate-500">Email: postmatrichelp@karnataka.gov.in</span>
              </div>

              <div>
                <strong className="block text-slate-900 font-semibold">AICTE Pragati Helpline</strong>
                <span className="text-slate-500">Helpline: 011-29581333</span>
              </div>
            </div>
          </div>
        </div>

        {/* Feedback Form */}
        <div className="md:col-span-2">
          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
            {submitted ? (
              <div className="text-center py-10 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="text-lg font-bold text-slate-900">Feedback Submitted Successfully</h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Thank you for helping us maintain accurate scheme data. Our verification team will review the reference guidelines.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', topic: 'Scheme Rule Discrepancy', message: '' }); }}
                  className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-bold text-base text-slate-900">Send Inquiry or Correction</h3>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="student@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Topic
                  </label>
                  <select
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none bg-white"
                  >
                    <option value="Scheme Rule Discrepancy">Scheme Rule Discrepancy / Update</option>
                    <option value="Suggest New Scheme">Suggest a New Central or State Scheme</option>
                    <option value="Questionnaire Feedback">Eligibility Questionnaire Feedback</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Message / Government Order Reference
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Provide details, scheme name, or reference government notification..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm transition shadow-sm"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Feedback</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
