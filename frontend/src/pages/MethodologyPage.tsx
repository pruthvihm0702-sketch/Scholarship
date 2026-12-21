import React from 'react';
import { Compass, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export const MethodologyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-xl flex items-center justify-center mx-auto">
          <Compass className="w-7 h-7" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">Deterministic Rule Methodology</h1>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto">
          How our rules engine evaluates student eligibility without generative hallucination or arbitrary statistical guessing.
        </p>
      </div>

      <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm space-y-8 text-sm text-slate-700 leading-relaxed">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">Why Deterministic Rules?</h2>
          <p>
            Government scholarship schemes are governed by formal government orders, gazette notifications, and statutory rules. In education finance, an applicant either meets the income threshold or does not; an applicant either has the state domicile or does not.
          </p>
          <p>
            Probabilistic AI models or generative LLMs often hallucinate eligibility rules, guess criteria, or fail to enforce strict legal income cut-offs. Our engine is built entirely on <strong>deterministic, testable relational operators</strong>. Every rule evaluation can be independently verified, inspected, and traced to the exact clause in the government notification.
          </p>
        </section>

        {/* Section 2: Operators */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">Supported Operators</h2>
          <p>
            Each scheme eligibility criterion is modeled as a structured database record containing a field name, operator, and target threshold:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <code className="text-teal-700 font-bold block mb-1">equals / not_equals</code>
              Exact string or boolean comparison (e.g. Gender == Female, Single Girl Child == True).
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <code className="text-teal-700 font-bold block mb-1">in / not_in</code>
              Set membership checks (e.g. Category in [SC, ST], Domicile in [Karnataka, All-India]).
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <code className="text-teal-700 font-bold block mb-1">less_than_or_equal (&lt;=)</code>
              Numeric upper thresholds (e.g. Annual Family Income &lt;= ₹2,50,000).
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <code className="text-teal-700 font-bold block mb-1">greater_than_or_equal (&gt;=)</code>
              Numeric lower merit marks (e.g. Marks percentage &gt;= 80.0% for CSSS).
            </div>
          </div>
        </section>

        {/* Section 3: 3 Buckets */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">The Three-Tier Classification Engine</h2>
          <p>
            When a student runs a check, all active schemes in the database are evaluated against the student's in-memory profile and placed into one of three deterministic buckets:
          </p>

          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-emerald-950 font-bold block">1. Meets Listed Criteria</strong>
                <p className="text-xs text-emerald-900 mt-1">
                  Assigned only when <em>all published mandatory conditions</em> evaluate to PASS, no mandatory criteria are missing, and the scheme record is labeled as <code>verified_official</code>.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-950 font-bold block">2. Potential Match — Verification Needed</strong>
                <p className="text-xs text-amber-900 mt-1">
                  Assigned if the student passed available criteria, but:
                  <ul className="list-disc pl-5 mt-1 space-y-0.5">
                    <li>The student skipped an optional field needed for a mandatory rule (e.g., did not disclose family income).</li>
                    <li>The scheme data is labeled as <code>demo_unverified</code> or has incomplete published rules.</li>
                  </ul>
                  The portal never labels an unverified or incomplete scheme as definitively eligible.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-100 border border-slate-300 flex items-start gap-3">
              <XCircle className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 font-bold block">3. Does Not Meet Listed Criteria</strong>
                <p className="text-xs text-slate-700 mt-1">
                  Assigned whenever at least one published mandatory condition evaluates to FAIL (e.g. family income exceeds the threshold, or the applicant resides in a different state). The portal explicitly highlights the exact disqualifying criterion.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4 */}
        <section className="space-y-3 pt-4 border-t border-slate-100">
          <h2 className="text-xl font-bold text-slate-900">Authoritative Verification</h2>
          <p>
            No automated engine can replace the sovereign authority of the scheme's administering department. Once a student reviews their eligible schemes, they must submit certificates and formal applications on the designated portal (e.g., National Scholarship Portal or Karnataka State Scholarship Portal).
          </p>
        </section>
      </div>
    </div>
  );
};
