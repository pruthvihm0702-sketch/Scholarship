import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Filter,
  ChevronRight,
  RotateCcw,
  Layers,
  ChevronLeft
} from 'lucide-react';
import { api } from '../api/client';
import type { SchemeListItem } from '../types';
import { ConfidenceBadge } from '../components/common/ConfidenceBadge';
import { StatusBadge } from '../components/common/StatusBadge';

export const SchemesListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [schemes, setSchemes] = useState<SchemeListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [stateFilter, setStateFilter] = useState(searchParams.get('state') || '');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('scheme_type') || '');
  const [eduFilter, setEduFilter] = useState(searchParams.get('education_level') || '');
  const [catFilter, setCatFilter] = useState(searchParams.get('category') || '');
  const [benefitFilter, setBenefitFilter] = useState(searchParams.get('benefit_type') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('application_status') || '');
  const [confidenceFilter, setConfidenceFilter] = useState(searchParams.get('data_confidence') || '');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1'));

  // Filter options from metadata
  const [metadata, setMetadata] = useState<{
    states: string[];
    education_levels: string[];
    categories: string[];
    scheme_types: string[];
    benefit_types: string[];
    application_statuses: string[];
  }>({
    states: ['All-India', 'Karnataka', 'Maharashtra', 'Delhi', 'Tamil Nadu'],
    education_levels: ['Post-Matric (Class 11-12)', 'Undergraduate (UG)', 'Postgraduate (PG)', 'Diploma / Polytechnic', 'Ph.D / Research'],
    categories: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'],
    scheme_types: ['Central', 'State'],
    benefit_types: ['Direct Benefit Transfer', 'Tuition Fee Waiver', 'Maintenance Allowance', 'Composite'],
    application_statuses: ['open', 'closed', 'upcoming', 'rolling']
  });

  useEffect(() => {
    api.getFilterMetadata()
      .then((data) => setMetadata(data))
      .catch((err) => console.error('Failed to load filter metadata:', err));
  }, []);

  const loadSchemes = () => {
    setLoading(true);
    setError(null);

    const params: Record<string, string | number | undefined> = {
      q: q || undefined,
      state: stateFilter || undefined,
      scheme_type: typeFilter || undefined,
      education_level: eduFilter || undefined,
      category: catFilter || undefined,
      benefit_type: benefitFilter || undefined,
      application_status: statusFilter || undefined,
      data_confidence: confidenceFilter || undefined,
      page,
      page_size: 9,
    };

    api.getSchemes(params)
      .then((res) => {
        setSchemes(res.items);
        setTotal(res.total);
        setTotalPages(res.total_pages);
      })
      .catch((err) => {
        console.error('Failed to fetch schemes:', err);
        setError(err.message || 'Failed to load schemes.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSchemes();
  }, [q, stateFilter, typeFilter, eduFilter, catFilter, benefitFilter, statusFilter, confidenceFilter, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadSchemes();
  };

  const clearAllFilters = () => {
    setQ('');
    setStateFilter('');
    setTypeFilter('');
    setEduFilter('');
    setCatFilter('');
    setBenefitFilter('');
    setStatusFilter('');
    setConfidenceFilter('');
    setPage(1);
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    q || stateFilter || typeFilter || eduFilter || catFilter || benefitFilter || statusFilter || confidenceFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Schemes & Scholarships Directory
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Explore officially cataloged Indian Central and State government welfare schemes with verified criteria.
        </p>
      </div>

      {/* Search & Top Action Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title, department, or keyword (e.g. SSP, AICTE, SC/ST, Merit)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
        </form>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="px-3.5 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
          <Link
            to="/check"
            className="px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition shadow-sm whitespace-nowrap"
          >
            <span>Run Eligibility Check</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Main Grid: Filters Sidebar + Results Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <aside className="lg:col-span-1 space-y-6 bg-white p-5 rounded-xl border border-slate-200 shadow-sm h-fit">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Filter className="w-4 h-4 text-teal-600" />
              <span>Filter Directory</span>
            </h3>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-teal-700 hover:underline font-medium"
              >
                Clear
              </button>
            )}
          </div>

          {/* State / Domicile Filter */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              State / Region
            </label>
            <select
              value={stateFilter}
              onChange={(e) => { setStateFilter(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="">All States / Regions</option>
              {metadata.states.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* Scheme Type */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Central vs State
            </label>
            <select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="">All Scheme Types</option>
              {metadata.scheme_types.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Education Level */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Education Level
            </label>
            <select
              value={eduFilter}
              onChange={(e) => { setEduFilter(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="">All Education Levels</option>
              {metadata.education_levels.map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>

          {/* Target Category */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Social Category
            </label>
            <select
              value={catFilter}
              onChange={(e) => { setCatFilter(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="">All Categories</option>
              {metadata.categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Benefit Type */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Benefit Type
            </label>
            <select
              value={benefitFilter}
              onChange={(e) => { setBenefitFilter(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="">All Benefit Types</option>
              {metadata.benefit_types.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          {/* Application Status */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Application Window
            </label>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              {metadata.application_statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Data Confidence */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Verification Status
            </label>
            <select
              value={confidenceFilter}
              onChange={(e) => { setConfidenceFilter(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-teal-500 focus:outline-none"
            >
              <option value="">All Records</option>
              <option value="verified_official">Official Verified Only</option>
              <option value="demo_unverified">Demo / Unverified Only</option>
            </select>
          </div>
        </aside>

        {/* Results Container */}
        <main className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Showing {schemes.length} of {total} schemes</span>
            <span>Page {page} of {totalPages}</span>
          </div>

          {error && (
            <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 animate-pulse space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                  <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-14 bg-slate-100 rounded"></div>
                </div>
              ))}
            </div>
          ) : schemes.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 space-y-3">
              <Layers className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800 text-base">No schemes match your filter criteria</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try widening your search terms or clearing specific filters to see other results.
              </p>
              <button
                onClick={clearAllFilters}
                className="mt-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {schemes.map((scheme) => (
                <div
                  key={scheme.id}
                  className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition flex flex-col justify-between overflow-hidden group"
                >
                  <div className="p-6 space-y-3">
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
                      <p className="text-xs text-slate-500 mt-0.5">{scheme.authority_name}</p>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {scheme.short_description}
                    </p>

                    <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-400 block font-medium">Benefit</span>
                        <span className="font-semibold text-emerald-800">
                          {scheme.max_benefit_amount ? `Up to ₹${scheme.max_benefit_amount.toLocaleString('en-IN')}` : scheme.benefit_type}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Income Cap</span>
                        <span className="font-medium text-slate-700">
                          {scheme.max_annual_income ? `≤ ₹${scheme.max_annual_income.toLocaleString('en-IN')}` : 'No cap'}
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
                      <span>Full Criteria & Apply</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pt-4 flex items-center justify-between border-t border-slate-200">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <span className="text-xs text-slate-600 font-medium">
                Page {page} of {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
