import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
  FileText,
  IndianRupee,
  Compass,
  ArrowLeft,
  Building2,
  Phone,
  Mail,
  Clock,
  AlertCircle
} from 'lucide-react';
import { api } from '../api/client';
import type { SchemeDetail } from '../types';
import { ConfidenceBadge } from '../components/common/ConfidenceBadge';
import { StatusBadge } from '../components/common/StatusBadge';

export const SchemeDetailPage: React.FC = () => {
  const { identifier } = useParams<{ identifier: string }>();
  const [scheme, setScheme] = useState<SchemeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!identifier) return;
    setLoading(true);
    api.getSchemeDetail(identifier)
      .then((data) => setScheme(data))
      .catch((err) => {
        console.error('Failed to load scheme detail:', err);
        setError(err.message || 'Scheme not found.');
      })
      .finally(() => setLoading(false));
  }, [identifier]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-600 font-medium">Loading scheme details...</p>
      </div>
    );
  }

  if (error || !scheme) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-800">Scheme Record Not Found</h2>
        <p className="text-sm text-slate-500">
          The requested scheme could not be located in our directory.
        </p>
        <Link
          to="/schemes"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Directory</span>
        </Link>
      </div>
    );
  }

  const isDemo = scheme.data_confidence === 'demo_unverified';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <div>
        <Link
          to="/schemes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Schemes Directory</span>
        </Link>
      </div>

      {/* Demo Warning or Verified Trust Banner */}
      {isDemo ? (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 flex items-start gap-3 shadow-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm space-y-1">
            <strong className="font-bold uppercase tracking-wider block text-amber-900">
              Demo / Unverified Record Notice
            </strong>
            <p>
              This scheme record is labeled as <em>demonstration / seed data</em> for testing and development. The rules, deadlines, or amounts have NOT been verified against live gazette notifications and must NOT be used for real student application decisions.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 text-emerald-950 flex items-start gap-3 shadow-sm">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <strong className="font-bold block text-emerald-900">
              Officially Verified Government Scheme
            </strong>
            <p className="text-slate-600 mt-0.5">
              Criteria and details verified against official gazette / portal notifications. Last verified on{' '}
              <span className="font-semibold text-slate-900">
                {new Date(scheme.last_verified_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>.
            </p>
          </div>
        </div>
      )}

      {/* Scheme Header Card */}
      <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 text-slate-800">
              {scheme.state} • {scheme.scheme_type} Scheme
            </span>
            <span className="text-xs font-mono text-slate-400">Code: {scheme.code}</span>
          </div>

          <div className="flex items-center gap-2">
            <ConfidenceBadge confidence={scheme.data_confidence} showDetails />
            <StatusBadge status={scheme.application_status} />
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
          {scheme.title}
        </h1>

        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
          <Building2 className="w-4 h-4 text-teal-600 shrink-0" />
          <span>{scheme.authority?.name || scheme.authority_name}</span>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed pt-2">
          {scheme.full_description || scheme.short_description}
        </p>

        {/* Quick summary metrics */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Target Categories</span>
            <span className="font-semibold text-slate-800">{scheme.target_categories}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Education Level</span>
            <span className="font-semibold text-slate-800">{scheme.education_level}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Income Ceiling</span>
            <span className="font-semibold text-slate-800">
              {scheme.max_annual_income ? `≤ ₹${scheme.max_annual_income.toLocaleString('en-IN')}/yr` : 'No income cap'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Academic Year</span>
            <span className="font-semibold text-slate-800">{scheme.academic_year}</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Details & Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Rules, Benefits, Documents, Steps */}
        <div className="lg:col-span-2 space-y-8">
          {/* Benefits Section */}
          <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <IndianRupee className="w-5 h-5 text-emerald-600" />
              <span>Entitlements & Benefits</span>
            </h2>

            <div className="space-y-3">
              {scheme.benefits && scheme.benefits.length > 0 ? (
                scheme.benefits.map((b) => (
                  <div key={b.id} className="p-4 rounded-lg bg-emerald-50/50 border border-emerald-100 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-emerald-950">{b.title}</span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        {b.benefit_type}
                      </span>
                    </div>
                    {b.amount && (
                      <div className="text-sm font-extrabold text-emerald-900">
                        ₹{b.amount.toLocaleString('en-IN')} <span className="text-xs font-normal text-emerald-700">({b.frequency})</span>
                      </div>
                    )}
                    <p className="text-xs text-slate-600">{b.description}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">{scheme.benefit_summary}</p>
              )}
            </div>
          </section>

          {/* Structured Eligibility Criteria Rules */}
          <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-600" />
                <span>Deterministic Eligibility Criteria</span>
              </h2>
              <span className="text-xs text-slate-500">Evaluated deterministically</span>
            </div>

            <div className="space-y-3">
              {scheme.rules && scheme.rules.length > 0 ? (
                scheme.rules.map((rule) => (
                  <div key={rule.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{rule.criterion_name}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${rule.is_mandatory ? 'bg-slate-200 text-slate-800' : 'bg-slate-100 text-slate-500'}`}>
                        {rule.is_mandatory ? 'Mandatory' : 'Optional'}
                      </span>
                    </div>
                    <p className="text-slate-700">{rule.description}</p>
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500 border-t border-slate-200/60">
                      <span>Condition: <code className="text-slate-800">{rule.field_name} {rule.operator} {rule.target_value}</code></span>
                      {rule.source_reference && (
                        <span className="text-teal-700 font-medium">Ref: {rule.source_reference}</span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">No structured rules recorded.</p>
              )}
            </div>
          </section>

          {/* Required Documents */}
          <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>Required Documents Checklist</span>
            </h2>

            <div className="space-y-2.5">
              {scheme.documents && scheme.documents.length > 0 ? (
                scheme.documents.map((doc) => (
                  <div key={doc.id} className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 bg-white text-xs">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900 font-semibold">{doc.document_name}</strong>
                        {doc.is_mandatory && (
                          <span className="text-[10px] font-bold text-rose-600 uppercase">Mandatory</span>
                        )}
                      </div>
                      {doc.description && <p className="text-slate-600 mt-0.5">{doc.description}</p>}
                      {doc.issuing_authority && (
                        <p className="text-slate-400 text-[11px] mt-0.5">Issuing Authority: {doc.issuing_authority}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">Standard KYC, study certificate, and income proofs required.</p>
              )}
            </div>
          </section>

          {/* Exclusions & Application Steps */}
          {(scheme.exclusions || scheme.application_steps) && (
            <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-900">Application Steps & Exclusions</h2>
              {scheme.exclusions && (
                <div className="p-3.5 rounded-lg bg-rose-50/60 border border-rose-200 text-xs text-rose-900 space-y-1">
                  <strong className="font-semibold block text-rose-950">Exclusions:</strong>
                  <p>{scheme.exclusions}</p>
                </div>
              )}
              {scheme.application_steps && (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
                  <strong className="font-semibold block text-slate-900">Application Procedure:</strong>
                  <p className="whitespace-pre-line leading-relaxed">{scheme.application_steps}</p>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right Sidebar: Official Application Links & Administration */}
        <div className="space-y-6">
          {/* Action Box */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
              Official Application Portal
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              Applications must be submitted directly through the designated government portal.
            </p>

            <a
              href={scheme.official_application_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-sm transition"
            >
              <span>Apply on Official Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            {scheme.official_guidelines_url && (
              <a
                href={scheme.official_guidelines_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
              >
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>Download Official Guidelines (PDF)</span>
              </a>
            )}

            <a
              href={scheme.official_source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 hover:bg-slate-50 text-slate-700 transition"
            >
              <span>View Department Source Page</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>

            <div className="pt-2 border-t border-slate-100">
              <Link
                to="/check"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 transition"
              >
                <Compass className="w-3.5 h-3.5 text-teal-400" />
                <span>Check Your Eligibility</span>
              </Link>
            </div>
          </div>

          {/* Administering Authority Card */}
          {scheme.authority && (
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-3 text-xs">
              <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
                Administering Authority
              </h3>
              <div>
                <strong className="block text-slate-900 font-semibold">{scheme.authority.name}</strong>
                <span className="text-slate-500">Government Level: {scheme.authority.level}</span>
              </div>
              {scheme.authority.description && (
                <p className="text-slate-600 leading-relaxed">{scheme.authority.description}</p>
              )}
              {scheme.authority.helpline_number && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-3.5 h-3.5 text-teal-600" />
                  <span>Helpline: {scheme.authority.helpline_number}</span>
                </div>
              )}
              {scheme.authority.contact_email && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-teal-600" />
                  <span>Email: {scheme.authority.contact_email}</span>
                </div>
              )}
            </div>
          )}

          {/* Verification Audit Card */}
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 text-xs space-y-2 text-slate-600">
            <h4 className="font-semibold text-slate-900 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>Record Audit Information</span>
            </h4>
            <div>
              <span>Last Checked / Verified: </span>
              <span className="font-medium text-slate-900">
                {new Date(scheme.last_verified_date).toLocaleDateString()}
              </span>
            </div>
            {scheme.verifier_notes && (
              <div>
                <span className="block font-medium text-slate-700">Verifier Audit Notes:</span>
                <p className="text-slate-500 italic mt-0.5">{scheme.verifier_notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
