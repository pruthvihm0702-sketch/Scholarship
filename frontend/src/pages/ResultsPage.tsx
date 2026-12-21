import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RotateCcw,
  Printer,
  Info,
  BookOpen
} from 'lucide-react';
import type { EligibilityCheckResponse } from '../types';
import { ConfidenceBadge } from '../components/common/ConfidenceBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { safeSessionStorage } from '../lib/safeStorage';

export const ResultsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [resultsData, setResultsData] = useState<EligibilityCheckResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'meets' | 'potential' | 'does_not_meet'>('meets');
  const [expandedSchemeIds, setExpandedSchemeIds] = useState<Record<number, boolean>>({});

  useEffect(() => {
    // Check location state first, then fallback to sessionStorage
    if (location.state?.result) {
      setResultsData(location.state.result);
      // Automatically expand first scheme in meets_criteria if available
      if (location.state.result.meets_criteria?.length > 0) {
        setExpandedSchemeIds({ [location.state.result.meets_criteria[0].scheme_id]: true });
      }
    } else {
      const stored = safeSessionStorage.getItem('eligibility_results');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setResultsData(parsed);
          if (parsed.meets_criteria?.length > 0) {
            setExpandedSchemeIds({ [parsed.meets_criteria[0].scheme_id]: true });
          }
        } catch {
          navigate('/check');
        }
      } else {
        navigate('/check');
      }
    }
  }, [location, navigate]);

  if (!resultsData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-600 font-medium">Loading your evaluation results...</p>
      </div>
    );
  }

  const toggleExpand = (id: number) => {
    setExpandedSchemeIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const { meets_criteria, potential_matches, does_not_meet } = resultsData;

  const getFilteredSchemes = () => {
    if (activeTab === 'meets') return meets_criteria;
    if (activeTab === 'potential') return potential_matches;
    if (activeTab === 'does_not_meet') return does_not_meet;
    return [...meets_criteria, ...potential_matches, ...does_not_meet];
  };

  const schemesToDisplay = getFilteredSchemes();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800">
              Evaluation Complete
            </span>
            <span className="text-xs text-slate-500">
              Evaluated {resultsData.total_evaluated} total published schemes
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Your Eligibility Results & Reasoning
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Every match is deterministically calculated from official rules. Inspect per-criterion pass/fail reasons below.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/check"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition shadow-sm"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
            <span>Edit Profile</span>
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-slate-800 text-white hover:bg-slate-700 transition shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Authoritative Disclaimer Banner */}
      <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs sm:text-sm flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-semibold block text-amber-950">
            Statutory Notice Regarding Government Approvals:
          </strong>
          {resultsData.disclaimer} Final approval, certificate verification, and monetary disbursals are executed exclusively by the administering Government authorities through their designated portals (such as National Scholarship Portal or Karnataka State Scholarship Portal).
        </div>
      </div>

      {/* 3 Categories Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Category 1: Meets Listed Criteria */}
        <button
          onClick={() => setActiveTab('meets')}
          className={`p-5 rounded-xl border text-left transition relative ${
            activeTab === 'meets'
              ? 'bg-emerald-50/70 border-emerald-400 ring-2 ring-emerald-400/30'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Meets Listed Criteria
            </span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-950">
            {meets_criteria.length}
          </div>
          <p className="text-xs text-slate-600 mt-1">
            All published mandatory criteria satisfied with verified rules.
          </p>
        </button>

        {/* Category 2: Potential Match — Verification Needed */}
        <button
          onClick={() => setActiveTab('potential')}
          className={`p-5 rounded-xl border text-left transition relative ${
            activeTab === 'potential'
              ? 'bg-amber-50/70 border-amber-400 ring-2 ring-amber-400/30'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Potential Match — Verification Needed
            </span>
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl font-extrabold text-amber-950">
            {potential_matches.length}
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Criteria align, but missing input or unverified demo status requires checking.
          </p>
        </button>

        {/* Category 3: Does Not Meet Listed Criteria */}
        <button
          onClick={() => setActiveTab('does_not_meet')}
          className={`p-5 rounded-xl border text-left transition relative ${
            activeTab === 'does_not_meet'
              ? 'bg-slate-100 border-slate-400 ring-2 ring-slate-300'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Does Not Meet Criteria
            </span>
            <XCircle className="w-5 h-5 text-slate-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">
            {does_not_meet.length}
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Fails one or more mandatory criteria (income, domicile, marks, or category).
          </p>
        </button>
      </div>

      {/* Tabs Filter Bar */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto text-sm">
        <button
          onClick={() => setActiveTab('meets')}
          className={`px-4 py-2 font-semibold rounded-lg transition whitespace-nowrap ${
            activeTab === 'meets'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Meets Criteria ({meets_criteria.length})
        </button>
        <button
          onClick={() => setActiveTab('potential')}
          className={`px-4 py-2 font-semibold rounded-lg transition whitespace-nowrap ${
            activeTab === 'potential'
              ? 'bg-amber-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Potential Matches ({potential_matches.length})
        </button>
        <button
          onClick={() => setActiveTab('does_not_meet')}
          className={`px-4 py-2 font-semibold rounded-lg transition whitespace-nowrap ${
            activeTab === 'does_not_meet'
              ? 'bg-slate-700 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Does Not Meet ({does_not_meet.length})
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 font-semibold rounded-lg transition whitespace-nowrap ${
            activeTab === 'all'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Schemes ({resultsData.total_evaluated})
        </button>
      </div>

      {/* Scheme Cards List */}
      <div className="space-y-6">
        {schemesToDisplay.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-3">
            <HelpCircle className="w-12 h-12 text-slate-400 mx-auto" />
            <h3 className="font-bold text-lg text-slate-800">No schemes found in this category</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Try switching tabs above or adjusting your questionnaire responses to see other schemes.
            </p>
          </div>
        ) : (
          schemesToDisplay.map((item) => {
            const isExpanded = !!expandedSchemeIds[item.scheme_id];
            const isMeets = item.overall_status === 'Meets listed criteria';
            const isPotential = item.overall_status === 'Potential match — verification needed';

            return (
              <div
                key={item.scheme_id}
                className={`bg-white rounded-xl border transition shadow-sm overflow-hidden ${
                  isMeets
                    ? 'border-emerald-200 hover:border-emerald-300'
                    : isPotential
                    ? 'border-amber-200 hover:border-amber-300'
                    : 'border-slate-200 opacity-90'
                }`}
              >
                {/* Header card info */}
                <div className="p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          isMeets
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : isPotential
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-slate-100 text-slate-700 border border-slate-300'
                        }`}
                      >
                        {item.overall_status}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {item.state} • {item.scheme_type}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <ConfidenceBadge confidence={item.data_confidence} />
                      <StatusBadge status={item.application_status} />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      <Link to={`/schemes/${item.scheme_code}`} className="hover:text-teal-700 transition">
                        {item.scheme_title}
                      </Link>
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{item.authority_name}</p>
                  </div>

                  {/* Summary reasoning */}
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-700 flex items-start gap-2">
                    <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-semibold text-slate-900">Engine Reasoning: </strong>
                      <span>{item.summary_reason}</span>
                    </div>
                  </div>

                  {/* Highlight missing or disqualifying criteria */}
                  {item.disqualifying_criteria.length > 0 && (
                    <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
                      <strong className="font-semibold flex items-center gap-1.5 text-rose-950">
                        <XCircle className="w-4 h-4 text-rose-600" />
                        Disqualifying Criteria:
                      </strong>
                      <ul className="list-disc pl-5 space-y-0.5 text-rose-800">
                        {item.disqualifying_criteria.map((dc, idx) => (
                          <li key={idx}>{dc}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {item.missing_information.length > 0 && (
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                      <strong className="font-semibold flex items-center gap-1.5 text-amber-950">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        Information Requiring Verification:
                      </strong>
                      <ul className="list-disc pl-5 space-y-0.5 text-amber-800">
                        {item.missing_information.map((mi, idx) => (
                          <li key={idx}>{mi}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Benefits overview */}
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
                      <span className="text-slate-400 block font-medium">Estimated Benefit</span>
                      <span className="font-semibold text-emerald-800 text-sm">
                        {item.max_benefit_amount ? `Up to ₹${item.max_benefit_amount.toLocaleString('en-IN')}` : 'Tuition Waiver'}
                      </span>
                      <p className="text-slate-500 text-[11px] mt-0.5">{item.benefit_summary}</p>
                    </div>

                    <div className="p-2.5 rounded bg-slate-50 border border-slate-100 flex flex-col justify-between">
                      <div>
                        <span className="text-slate-400 block font-medium">Criteria Summary</span>
                        <span className="font-semibold text-slate-800">
                          {item.passed_criteria_count} Passed • {item.failed_criteria_count} Failed • {item.unknown_criteria_count} Unknown
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleExpand(item.scheme_id)}
                        className="text-teal-700 hover:text-teal-800 font-semibold text-xs inline-flex items-center gap-1 mt-2 text-left"
                      >
                        <span>{isExpanded ? 'Hide Criterion Breakdown' : 'Inspect Criterion Breakdown'}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Criterion Breakdown Drawer (Accordion) */}
                {isExpanded && (
                  <div className="border-t border-slate-200 bg-slate-50/60 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700">
                        Detailed Criterion-by-Criterion Audit
                      </h4>
                      <span className="text-xs text-slate-500">
                        Strict deterministic evaluation against published criteria
                      </span>
                    </div>

                    <div className="space-y-2">
                      {item.criterion_results.map((cr, idx) => {
                        const isPass = cr.status === 'PASS';
                        const isFail = cr.status === 'FAIL';
                        const isUnknown = cr.status === 'UNKNOWN';
                        return (
                          <div
                            key={idx}
                            className={`p-3.5 rounded-lg border text-xs space-y-1.5 ${
                              isPass
                                ? 'bg-emerald-50/50 border-emerald-200'
                                : isFail
                                ? 'bg-rose-50/50 border-rose-200'
                                : cr.status === 'NOT_APPLICABLE'
                                ? 'bg-slate-100 border-slate-200'
                                : 'bg-amber-50/50 border-amber-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                {isPass && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                                {isFail && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                                {isUnknown && <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />}
                                {cr.status === 'NOT_APPLICABLE' && <span className="w-4 h-4 text-slate-400 font-bold shrink-0">—</span>}

                                <span className="font-semibold text-slate-900 text-sm">
                                  {cr.criterion_name}
                                </span>
                              </div>

                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                  isPass
                                    ? 'bg-emerald-200/60 text-emerald-900'
                                    : isFail
                                    ? 'bg-rose-200/60 text-rose-900'
                                    : 'bg-amber-200/60 text-amber-900'
                                }`}
                              >
                                {cr.status} {cr.is_mandatory ? '(Mandatory)' : '(Optional)'}
                              </span>
                            </div>

                            <p className="text-slate-700 leading-relaxed">{cr.reason}</p>

                            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                              <span>Field: <code className="text-slate-800">{cr.field_name}</code></span>
                              <span>Operator: <code className="text-slate-800">{cr.operator}</code></span>
                              {cr.source_reference && (
                                <span className="text-teal-700 font-medium">
                                  Ref: {cr.source_reference}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Footer Action buttons */}
                <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="text-slate-500">
                    Authority: <span className="font-medium text-slate-800">{item.authority_name}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/schemes/${item.scheme_code}`}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-300 font-semibold text-slate-700 hover:bg-slate-100 transition inline-flex items-center gap-1"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Full Scheme Info</span>
                    </Link>

                    <a
                      href={item.official_application_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold transition inline-flex items-center gap-1 shadow-sm"
                    >
                      <span>Apply on Official Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
