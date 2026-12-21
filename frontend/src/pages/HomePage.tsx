import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Search,
  CheckCircle2,
  FileText,
  ChevronRight,
  TrendingUp,
  Landmark,
  GraduationCap,
  Sparkles,
  Award
} from 'lucide-react';
import { api } from '../api/client';
import type { SchemeListItem } from '../types';
import { ConfidenceBadge } from '../components/common/ConfidenceBadge';
import { StatusBadge } from '../components/common/StatusBadge';

export const HomePage: React.FC = () => {
  const [featuredSchemes, setFeaturedSchemes] = useState<SchemeListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.getFeaturedSchemes()
      .then((data) => setFeaturedSchemes(data))
      .catch((err) => console.error('Failed to load featured schemes:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/schemes?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/schemes');
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-slate-900 via-slate-850 to-slate-900 text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-950/80 border border-teal-500/40 text-teal-300 text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-teal-400" />
            <span>Deterministic Rule-Based Matching for Indian Students</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Find Scholarships & Government Schemes <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-emerald-300 to-cyan-400">
              Matching Your Exact Profile
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed">
            Answer a few quick questions regarding your education, state, and category. Our rule engine verifies published government criteria deterministically with zero personal data tracking.
          </p>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/check"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg text-base font-semibold bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/20 transition transform active:scale-95"
            >
              <Compass className="w-5 h-5" />
              <span>Start Eligibility Check</span>
            </Link>
            <Link
              to="/schemes"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg text-base font-medium bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition"
            >
              <FileText className="w-5 h-5 text-slate-400" />
              <span>Explore All Schemes</span>
            </Link>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto pt-6">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by scheme name, authority, or keyword (e.g. Karnataka SSP, Pragati, CSSS)..."
                className="w-full pl-11 pr-28 py-3.5 rounded-xl bg-slate-800/90 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400 text-sm shadow-inner"
              />
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 pointer-events-none" />
              <button
                type="submit"
                className="absolute right-2 px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold rounded-lg transition"
              >
                Search
              </button>
            </form>
          </div>

          {/* Transparency badges */}
          <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto text-xs text-slate-400">
            <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-slate-800/50 border border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>No Aadhaar or Bank Info Required</span>
            </div>
            <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-slate-800/50 border border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Responses Never Saved by Default</span>
            </div>
            <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-slate-800/50 border border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Official Government Source Links</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-2 mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">How the Checker Works</h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
            A three-step deterministic process ensuring precision, objective criteria matching, and direct access to official government application portals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-lg mb-4">
              1
            </div>
            <h3 className="font-semibold text-lg text-slate-900 mb-2">Answer Questionnaire</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Provide your state of domicile, education level, category, and income band. No sensitive identities, accounts, or passwords needed.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-lg mb-4">
              2
            </div>
            <h3 className="font-semibold text-lg text-slate-900 mb-2">Deterministic Evaluation</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Our rule engine matches each rule strictly against published government guidelines and categorizes into <em>Meets listed criteria</em>, <em>Potential match</em>, or <em>Does not meet</em>.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-lg mb-4">
              3
            </div>
            <h3 className="font-semibold text-lg text-slate-900 mb-2">Apply on Official Portal</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Inspect required documents, deadline windows, and step-by-step instructions. Jump directly to official portals (NSP, SSP Karnataka, AICTE).
            </p>
          </div>
        </div>
      </section>

      {/* Featured Schemes Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Featured Government Schemes</h2>
            <p className="text-slate-600 text-sm mt-1">
              Real schemes actively verified from Central Ministries and State portals.
            </p>
          </div>
          <Link
            to="/schemes"
            className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            <span>View all schemes</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 animate-pulse space-y-4">
                <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                <div className="h-16 bg-slate-100 rounded"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredSchemes.map((scheme) => (
              <div
                key={scheme.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {scheme.state} • {scheme.scheme_type}
                    </span>
                    <ConfidenceBadge confidence={scheme.data_confidence} />
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-slate-900 group-hover:text-teal-700 transition">
                      <Link to={`/schemes/${scheme.code}`}>{scheme.title}</Link>
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">{scheme.authority_name}</p>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {scheme.short_description}
                  </p>

                  <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 block">Benefit Type</span>
                      <span className="font-medium text-slate-800">{scheme.benefit_type}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Max Benefit</span>
                      <span className="font-semibold text-emerald-700">
                        {scheme.max_benefit_amount ? `Up to ₹${scheme.max_benefit_amount.toLocaleString('en-IN')}/yr` : 'Tuition waiver'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <StatusBadge status={scheme.application_status} />
                  <Link
                    to={`/schemes/${scheme.code}`}
                    className="font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
                  >
                    <span>View Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Discovery by Category & Level */}
      <section className="bg-slate-100 py-12 px-4 sm:px-6 lg:px-8 border-y border-slate-200">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Explore by Category or Education Level</h2>
            <p className="text-slate-600 text-sm mt-1">Quickly browse schemes targeted to your educational journey</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <Link
              to="/schemes?state=Karnataka"
              className="bg-white p-4 rounded-xl border border-slate-200 text-center hover:border-teal-500 hover:shadow-sm transition"
            >
              <Landmark className="w-6 h-6 text-teal-600 mx-auto mb-2" />
              <div className="font-semibold text-sm text-slate-900">Karnataka SSP</div>
              <span className="text-xs text-slate-500">Post-Matric Schemes</span>
            </Link>

            <Link
              to="/schemes?scheme_type=Central"
              className="bg-white p-4 rounded-xl border border-slate-200 text-center hover:border-teal-500 hover:shadow-sm transition"
            >
              <GraduationCap className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <div className="font-semibold text-sm text-slate-900">Central All-India</div>
              <span className="text-xs text-slate-500">NSP Portal Schemes</span>
            </Link>

            <Link
              to="/schemes?category=SC"
              className="bg-white p-4 rounded-xl border border-slate-200 text-center hover:border-teal-500 hover:shadow-sm transition"
            >
              <Award className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <div className="font-semibold text-sm text-slate-900">SC & ST Students</div>
              <span className="text-xs text-slate-500">100% Fee Reimbursements</span>
            </Link>

            <Link
              to="/schemes?education_level=Undergraduate (UG)"
              className="bg-white p-4 rounded-xl border border-slate-200 text-center hover:border-teal-500 hover:shadow-sm transition"
            >
              <TrendingUp className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              <div className="font-semibold text-sm text-slate-900">Undergraduate (UG)</div>
              <span className="text-xs text-slate-500">Degrees & Diplomas</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
