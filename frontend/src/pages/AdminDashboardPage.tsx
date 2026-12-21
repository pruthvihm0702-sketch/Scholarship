import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  LogOut,
  Search,
  RefreshCw,
  X,
  Download,
  RotateCcw,
} from 'lucide-react';
import { api } from '../api/client';
import type { SchemeListItem, DashboardStats, AuditLog, User } from '../types';
import { ConfidenceBadge } from '../components/common/ConfidenceBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { safeLocalStorage } from '../lib/safeStorage';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const isLocalMode = api.isLocalMode();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [schemes, setSchemes] = useState<SchemeListItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [activeTab, setActiveTab] = useState<'schemes' | 'audit'>('schemes');
  const [loading, setLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modals
  const [verifyModalScheme, setVerifyModalScheme] = useState<SchemeListItem | null>(null);
  const [verifyConfidence, setVerifyConfidence] = useState<'verified_official' | 'demo_unverified'>('verified_official');
  const [verifyNotes, setVerifyNotes] = useState('');

  const [addRuleModalScheme, setAddRuleModalScheme] = useState<SchemeListItem | null>(null);
  const [newRule, setNewRule] = useState({
    field_name: 'domicile_state',
    operator: 'in',
    target_value: '["Karnataka"]',
    is_mandatory: true,
    criterion_name: '',
    description: '',
    failure_message: '',
    source_reference: '',
  });

  const [createSchemeModalOpen, setCreateSchemeModalOpen] = useState(false);
  const [newScheme, setNewScheme] = useState({
    code: '',
    title: '',
    short_description: '',
    authority_id: 1,
    scheme_type: 'Central',
    state: 'All-India',
    education_level: 'Undergraduate (UG)',
    target_categories: 'All',
    gender_eligibility: 'All',
    max_annual_income: 250000,
    benefit_type: 'Direct Benefit Transfer',
    max_benefit_amount: 25000,
    benefit_summary: 'Annual direct benefit transfer scholarship.',
    application_status: 'open',
    official_application_url: 'https://scholarships.gov.in/',
    official_source_url: 'https://scholarships.gov.in/',
    data_confidence: 'verified_official',
  });

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, schemesData, logsData] = await Promise.all([
        api.getAdminStats(),
        api.getAdminSchemes(),
        api.getAuditLogs(30),
      ]);
      setStats(statsData);
      setSchemes(schemesData);
      setAuditLogs(logsData);
    } catch (err: unknown) {
      const text = err instanceof Error ? err.message : 'Error loading dashboard data.';
      setMsg({ type: 'error', text });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = safeLocalStorage.getItem('scheme_admin_token');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    let cancelled = false;
    api
      .getCurrentUser()
      .then((user) => {
        if (!cancelled) {
          setCurrentUser(user);
          void loadDashboardData();
        }
      })
      .catch(() => {
        if (!cancelled) {
          api.logout();
          navigate('/admin/login');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [navigate, loadDashboardData]);

  const handleLogout = () => {
    api.logout();
    navigate('/admin/login');
  };

  const handleExportJson = () => {
    try {
      const json = api.exportLocalSchemesJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'schemes-export.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Export failed.' });
    }
  };

  const handleResetLocal = () => {
    if (!window.confirm('Reset all local browser scheme edits back to the default curated dataset?')) {
      return;
    }
    try {
      api.resetLocalData();
      setMsg({ type: 'success', text: 'Local scheme data reset to default dataset.' });
      void loadDashboardData();
    } catch (err: unknown) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Reset failed.' });
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyModalScheme) return;
    try {
      await api.verifyScheme(verifyModalScheme.id, {
        data_confidence: verifyConfidence,
        verified_notes: verifyNotes,
      });
      setMsg({ type: 'success', text: `Scheme '${verifyModalScheme.code}' verification status updated.` });
      setVerifyModalScheme(null);
      void loadDashboardData();
    } catch (err: unknown) {
      setMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update verification status.',
      });
    }
  };

  const handleAddRuleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addRuleModalScheme) return;
    try {
      await api.addSchemeRule(addRuleModalScheme.id, newRule);
      setMsg({ type: 'success', text: `Rule '${newRule.criterion_name}' added to scheme.` });
      setAddRuleModalScheme(null);
      setNewRule({
        field_name: 'domicile_state',
        operator: 'in',
        target_value: '["Karnataka"]',
        is_mandatory: true,
        criterion_name: '',
        description: '',
        failure_message: '',
        source_reference: '',
      });
      void loadDashboardData();
    } catch (err: unknown) {
      setMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to add rule.',
      });
    }
  };

  const handleCreateSchemeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createScheme({
        ...newScheme,
        max_annual_income: Number(newScheme.max_annual_income) || null,
        max_benefit_amount: Number(newScheme.max_benefit_amount) || null,
      });
      setMsg({ type: 'success', text: `New scheme '${newScheme.code}' created successfully.` });
      setCreateSchemeModalOpen(false);
      void loadDashboardData();
    } catch (err: unknown) {
      setMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to create scheme.',
      });
    }
  };

  const handleDeleteScheme = async (scheme: SchemeListItem) => {
    if (!window.confirm(`Are you sure you want to permanently delete scheme '${scheme.title}' (${scheme.code})?`)) {
      return;
    }
    try {
      await api.deleteScheme(scheme.id);
      setMsg({ type: 'success', text: `Scheme '${scheme.code}' deleted.` });
      void loadDashboardData();
    } catch (err: unknown) {
      setMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete scheme.',
      });
    }
  };

  const filteredSchemes = schemes.filter((s) => {
    if (!searchFilter.trim()) return true;
    const term = searchFilter.toLowerCase();
    return (
      s.title.toLowerCase().includes(term) ||
      s.code.toLowerCase().includes(term) ||
      s.state.toLowerCase().includes(term) ||
      s.authority_name.toLowerCase().includes(term)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Bar with Admin Profile */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800 uppercase">
              {currentUser?.role || 'Administrator'}
            </span>
            {isLocalMode && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                Local Browser Mode
              </span>
            )}
            <span className="text-xs text-slate-500">{currentUser?.email}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Scheme Governance & Rule Administration
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCreateSchemeModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Scheme</span>
          </button>
          {isLocalMode && (
            <>
              <button
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                title="Download schemes as JSON"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export</span>
              </button>
              <button
                onClick={handleResetLocal}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                title="Reset local browser edits"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Reset</span>
              </button>
            </>
          )}
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            <LogOut className="w-3.5 h-3.5 text-slate-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Message Alert */}
      {msg && (
        <div
          className={`p-4 rounded-lg text-xs flex items-center justify-between ${
            msg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <span>{msg.text}</span>
          <button onClick={() => setMsg(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-slate-400 text-xs block font-medium">Total Schemes</span>
            <span className="text-2xl font-extrabold text-slate-900">{stats.total_schemes}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-slate-400 text-xs block font-medium">Verified Official</span>
            <span className="text-2xl font-extrabold text-emerald-700">{stats.verified_schemes}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-slate-400 text-xs block font-medium">Demo / Unverified</span>
            <span className="text-2xl font-extrabold text-amber-700">{stats.demo_schemes}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-slate-400 text-xs block font-medium">Open Windows</span>
            <span className="text-2xl font-extrabold text-blue-700">{stats.open_applications}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-slate-400 text-xs block font-medium">Active Rules</span>
            <span className="text-2xl font-extrabold text-purple-700">{stats.rules_count}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-slate-400 text-xs block font-medium">Authorities</span>
            <span className="text-2xl font-extrabold text-slate-700">{stats.authorities_count}</span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-sm">
        <button
          onClick={() => setActiveTab('schemes')}
          className={`px-4 py-2 font-semibold rounded-lg transition ${
            activeTab === 'schemes' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Schemes & Rules Catalog ({schemes.length})
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 font-semibold rounded-lg transition ${
            activeTab === 'audit' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Audit History Logs ({auditLogs.length})
        </button>
      </div>

      {/* TAB 1: Schemes Management */}
      {activeTab === 'schemes' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter schemes by name, code..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            </div>

            <button
              onClick={() => void loadDashboardData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Loading...' : 'Refresh'}</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-y border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Scheme Details</th>
                  <th className="py-3 px-4">State / Type</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Last Verified</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSchemes.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-bold text-slate-900">{s.title}</div>
                      <div className="font-mono text-[11px] text-slate-400">{s.code}</div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-medium text-slate-800">{s.state}</span>
                      <span className="block text-[11px] text-slate-500">{s.scheme_type}</span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <ConfidenceBadge confidence={s.data_confidence} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={s.application_status} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                      {new Date(s.last_verified_date).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        onClick={() => {
                          setVerifyModalScheme(s);
                          setVerifyConfidence(s.data_confidence);
                          setVerifyNotes('');
                        }}
                        className="px-2.5 py-1 rounded bg-teal-50 text-teal-800 hover:bg-teal-100 font-semibold border border-teal-200 transition"
                      >
                        Verify
                      </button>
                      <button
                        onClick={() => setAddRuleModalScheme(s)}
                        className="px-2.5 py-1 rounded bg-slate-100 text-slate-800 hover:bg-slate-200 font-semibold border border-slate-300 transition"
                      >
                        + Rule
                      </button>
                      <button
                        onClick={() => handleDeleteScheme(s)}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 transition"
                        title="Delete scheme"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Audit Logs */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">System & Governance Audit Trail</h3>
            <span className="text-xs text-slate-500">Immutable chronological administrative activity</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-y border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Admin</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Entity</th>
                  <th className="py-2.5 px-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap font-medium text-slate-800">
                      {log.admin_email}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="font-bold text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-600">
                      {log.entity_type} {log.entity_code ? `(${log.entity_code})` : ''}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 max-w-md">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: Verify Scheme */}
      {verifyModalScheme && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900">
                Verify Scheme: {verifyModalScheme.code}
              </h3>
              <button onClick={() => setVerifyModalScheme(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleVerifySubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">
                  Confidence Status
                </label>
                <select
                  value={verifyConfidence}
                  onChange={(e) =>
                    setVerifyConfidence(e.target.value as 'verified_official' | 'demo_unverified')
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="verified_official">Official Verified (Live Gazette / Notification)</option>
                  <option value="demo_unverified">Demo / Unverified (Draft Seed Data)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">
                  Verifier Audit Notes
                </label>
                <textarea
                  rows={3}
                  value={verifyNotes}
                  onChange={(e) => setVerifyNotes(e.target.value)}
                  placeholder="Record source gazette number, verifying officer notes, or check date..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setVerifyModalScheme(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-teal-600 text-white font-semibold hover:bg-teal-500"
                >
                  Save Verification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Add Rule */}
      {addRuleModalScheme && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900">
                Add Rule to Scheme: {addRuleModalScheme.code}
              </h3>
              <button onClick={() => setAddRuleModalScheme(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddRuleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">
                  Criterion Title
                </label>
                <input
                  type="text"
                  required
                  value={newRule.criterion_name}
                  onChange={(e) => setNewRule({ ...newRule, criterion_name: e.target.value })}
                  placeholder="e.g. Karnataka Domicile Requirement"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">
                    Student Profile Field
                  </label>
                  <select
                    value={newRule.field_name}
                    onChange={(e) => setNewRule({ ...newRule, field_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="domicile_state">domicile_state</option>
                    <option value="education_level">education_level</option>
                    <option value="social_category">social_category</option>
                    <option value="annual_family_income">annual_family_income</option>
                    <option value="marks_percentage">marks_percentage</option>
                    <option value="gender">gender</option>
                    <option value="disability_status">disability_status</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">
                    Operator
                  </label>
                  <select
                    value={newRule.operator}
                    onChange={(e) => setNewRule({ ...newRule, operator: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="in">in (set membership)</option>
                    <option value="equals">equals (case-insensitive)</option>
                    <option value="less_than_or_equal">&lt;= (less than or equal)</option>
                    <option value="greater_than_or_equal">&gt;= (greater than or equal)</option>
                    <option value="boolean_equals">boolean_equals</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">
                  Target Value (JSON or string)
                </label>
                <input
                  type="text"
                  required
                  value={newRule.target_value}
                  onChange={(e) => setNewRule({ ...newRule, target_value: e.target.value })}
                  placeholder='e.g. ["Karnataka"] or 250000 or "Female"'
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">
                  Human-Friendly Description
                </label>
                <input
                  type="text"
                  required
                  value={newRule.description}
                  onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                  placeholder="e.g. Must have domicile in Karnataka."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">
                  Failure Message
                </label>
                <input
                  type="text"
                  required
                  value={newRule.failure_message}
                  onChange={(e) => setNewRule({ ...newRule, failure_message: e.target.value })}
                  placeholder="e.g. Applicant domicile must be Karnataka."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">
                  Government Source Reference
                </label>
                <input
                  type="text"
                  value={newRule.source_reference}
                  onChange={(e) => setNewRule({ ...newRule, source_reference: e.target.value })}
                  placeholder="e.g. Clause 4.1 of Government Order 2024"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddRuleModalScheme(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-teal-600 text-white font-semibold hover:bg-teal-500"
                >
                  Add Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Create Scheme */}
      {createSchemeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 space-y-4 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900">Create New Scheme Record</h3>
              <button onClick={() => setCreateSchemeModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSchemeSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Scheme Code</label>
                  <input
                    type="text"
                    required
                    value={newScheme.code}
                    onChange={(e) => setNewScheme({ ...newScheme, code: e.target.value })}
                    placeholder="e.g. KA-SSP-NEW-2026"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={newScheme.state}
                    onChange={(e) => setNewScheme({ ...newScheme, state: e.target.value })}
                    placeholder="e.g. Karnataka or All-India"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">Scheme Title</label>
                <input
                  type="text"
                  required
                  value={newScheme.title}
                  onChange={(e) => setNewScheme({ ...newScheme, title: e.target.value })}
                  placeholder="Official title of the scheme"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">Short Description</label>
                <textarea
                  rows={2}
                  required
                  value={newScheme.short_description}
                  onChange={(e) => setNewScheme({ ...newScheme, short_description: e.target.value })}
                  placeholder="Concise overview of benefits and target group"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Max Benefit Amount (INR)</label>
                  <input
                    type="number"
                    value={newScheme.max_benefit_amount}
                    onChange={(e) => setNewScheme({ ...newScheme, max_benefit_amount: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Max Annual Income (INR)</label>
                  <input
                    type="number"
                    value={newScheme.max_annual_income}
                    onChange={(e) => setNewScheme({ ...newScheme, max_annual_income: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Application URL</label>
                  <input
                    type="url"
                    required
                    value={newScheme.official_application_url}
                    onChange={(e) => setNewScheme({ ...newScheme, official_application_url: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 uppercase mb-1">Source URL</label>
                  <input
                    type="url"
                    required
                    value={newScheme.official_source_url}
                    onChange={(e) => setNewScheme({ ...newScheme, official_source_url: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1">Data Confidence</label>
                <select
                  value={newScheme.data_confidence}
                  onChange={(e) => setNewScheme({ ...newScheme, data_confidence: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="verified_official">Official Verified (Live Gazette)</option>
                  <option value="demo_unverified">Demo / Unverified (Draft)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateSchemeModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-teal-600 text-white font-semibold hover:bg-teal-500"
                >
                  Publish Scheme
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
