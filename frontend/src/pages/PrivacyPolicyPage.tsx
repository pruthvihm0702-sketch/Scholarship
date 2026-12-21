import React from 'react';
import { Shield, Lock } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-xl flex items-center justify-center mx-auto">
          <Shield className="w-7 h-7" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">Privacy Policy & Data Ethics</h1>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto">
          Built under strict data minimization principles and Indian privacy standards. We respect your anonymity.
        </p>
      </div>

      <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm space-y-8 text-sm text-slate-700 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">1. Data Minimization & Sensitive Data Prohibition</h2>
          <p>
            The Scholarship & Government Scheme Eligibility Checker strictly adheres to the principle of <em>data minimization</em>. We explicitly <strong>DO NOT</strong> collect, store, or process:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600">
            <li><strong>Aadhaar Numbers</strong> or Virtual IDs (VID).</li>
            <li><strong>Bank Account Numbers</strong>, IFSC codes, or UPI addresses.</li>
            <li><strong>Parent Identity Documents</strong>, PAN numbers, or Voter IDs.</li>
            <li>Student passwords, contact phone numbers, or residential addresses.</li>
          </ul>
          <p>
            We collect only the broad, non-identifying categorical responses (such as state, course level, general category, income band) strictly required to evaluate eligibility rules.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">2. In-Memory Processing & Zero Storage by Default</h2>
          <p>
            When you complete the eligibility questionnaire, your responses are evaluated directly in temporary server memory. Once the evaluation response is generated, your input payload is discarded from server memory and is <strong>never written to our persistent database</strong>.
          </p>
          <p>
            Results are temporarily held in your local web browser session (<code>sessionStorage</code>) to enable you to browse results, view breakdowns, or print summary reports without re-typing your answers. You may clear this data at any time by closing your browser tab or clicking "Clear Profile".
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">3. Voluntary Demographics & Disability Information</h2>
          <p>
            Information concerning benchmark disability (40%+ PwD) or gender is voluntarily supplied. It is used solely to discover specialized schemes (such as DEPwD disability allowances or girl child technical scholarships like AICTE Pragati) and is never shared with third parties or advertisers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">4. External Official Government Portal Links</h2>
          <p>
            This website provides transparent hyperlinks to external official portals, including the National Scholarship Portal (scholarships.gov.in) and State portals (ssp.postmatric.karnataka.gov.in). When you click an external link, you are governed by the privacy practices of that respective government ministry. We recommend reviewing their published portal terms before submitting official documents.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">5. Security Standards</h2>
          <p>
            All network communication is conducted over encrypted TLS (HTTPS). Endpoints implement strict Cross-Origin Resource Sharing (CORS) policies and protection headers to safeguard users.
          </p>
        </section>

        <div className="p-4 rounded-lg bg-teal-50 border border-teal-200 text-teal-950 text-xs flex items-center gap-3">
          <Lock className="w-5 h-5 text-teal-600 shrink-0" />
          <span>Questions or concerns regarding data practices? Reach out via our Contact & Feedback page.</span>
        </div>
      </div>
    </div>
  );
};
