import type {
  SchemeListItem,
  SchemeDetail,
  StudentProfileInput,
  EligibilityCheckResponse,
  User,
  DashboardStats,
  AuditLog,
} from '../types';
import { FILTER_METADATA, toSchemeListItem } from '../lib/schemesData';
import { evaluateEligibilityLocally } from '../lib/eligibilityEngine';
import { localStore } from '../lib/localStore';
import { safeLocalStorage } from '../lib/safeStorage';

const API_BASE = '/api';

const isFileProtocol =
  typeof window !== 'undefined' && window.location.protocol === 'file:';

let cachedBackendReachable: boolean | null = isFileProtocol ? false : null;

function getAuthHeader(): Record<string, string> {
  const token = safeLocalStorage.getItem('scheme_admin_token');
  if (token && !token.startsWith('local_')) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
}

class NetworkUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkUnavailableError';
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  if (isFileProtocol) {
    throw new NetworkUnavailableError('Running directly from local HTML file.');
  }

  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...options.headers,
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    cachedBackendReachable = false;
    throw new NetworkUnavailableError('Backend server is unreachable.');
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    // Static servers (e.g. Live Server, GitHub Pages) return HTML for /api/*
    cachedBackendReachable = false;
    throw new NetworkUnavailableError('Backend API endpoint is not hosted on this origin.');
  }

  cachedBackendReachable = true;

  if (!response.ok) {
    let errorDetail = 'Request failed';
    try {
      const errorJson = await response.json();
      errorDetail = errorJson.detail || JSON.stringify(errorJson);
    } catch {
      errorDetail = `${response.status} ${response.statusText}`;
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

async function withLocalFallback<T>(
  remote: () => Promise<T>,
  local: () => T
): Promise<T> {
  if (isFileProtocol || cachedBackendReachable === false) {
    return local();
  }
  try {
    return await remote();
  } catch (err) {
    if (err instanceof NetworkUnavailableError) {
      return local();
    }
    throw err;
  }
}

function getSchemesLocally(
  params: Record<string, string | number | undefined> = {}
) {
  let items = localStore.getSchemes().filter((s) => s.is_active);

  const q = String(params.q || '').trim().toLowerCase();
  if (q) {
    items = items.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.short_description.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.benefit_summary.toLowerCase().includes(q)
    );
  }

  const state = String(params.state || '').trim().toLowerCase();
  if (state && state !== 'all') {
    items = items.filter(
      (s) => s.state.toLowerCase().includes(state) || s.state === 'All-India'
    );
  }

  const schemeType = String(params.scheme_type || '').trim().toLowerCase();
  if (schemeType && schemeType !== 'all') {
    items = items.filter((s) => s.scheme_type.toLowerCase().includes(schemeType));
  }

  const educationLevel = String(params.education_level || '').trim().toLowerCase();
  if (educationLevel && educationLevel !== 'all') {
    items = items.filter(
      (s) =>
        s.education_level.toLowerCase().includes(educationLevel) ||
        s.education_level === 'All'
    );
  }

  const category = String(params.category || '').trim().toLowerCase();
  if (category && category !== 'all') {
    items = items.filter(
      (s) =>
        s.target_categories.toLowerCase().includes(category) ||
        s.target_categories === 'All'
    );
  }

  const maxIncome = Number(params.max_income);
  if (Number.isFinite(maxIncome) && maxIncome > 0) {
    items = items.filter(
      (s) => s.max_annual_income === undefined || s.max_annual_income >= maxIncome
    );
  }

  const benefitType = String(params.benefit_type || '').trim().toLowerCase();
  if (benefitType && benefitType !== 'all') {
    items = items.filter((s) => s.benefit_type.toLowerCase().includes(benefitType));
  }

  const applicationStatus = String(params.application_status || '')
    .trim()
    .toLowerCase();
  if (applicationStatus && applicationStatus !== 'all') {
    items = items.filter((s) => s.application_status === applicationStatus);
  }

  const dataConfidence = String(params.data_confidence || '').trim().toLowerCase();
  if (dataConfidence && dataConfidence !== 'all') {
    items = items.filter((s) => s.data_confidence === dataConfidence);
  }

  items.sort((a, b) => {
    if (a.data_confidence !== b.data_confidence) {
      return a.data_confidence > b.data_confidence ? -1 : 1;
    }
    return a.id - b.id;
  });

  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(params.page_size) || 20));
  const total = items.length;
  const start = (page - 1) * pageSize;

  return {
    total,
    page,
    page_size: pageSize,
    total_pages: total > 0 ? Math.ceil(total / pageSize) : 1,
    items: items.slice(start, start + pageSize).map(toSchemeListItem),
  };
}

export const api = {
  isLocalMode: () => {
    const token = safeLocalStorage.getItem('scheme_admin_token');
    return isFileProtocol || cachedBackendReachable === false || Boolean(token?.startsWith('local_'));
  },

  // Public Schemes
  getSchemes: (params: Record<string, string | number | undefined> = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.append(key, String(value));
      }
    });
    const qs = query.toString();
    return withLocalFallback(
      () =>
        request<{
          total: number;
          page: number;
          page_size: number;
          total_pages: number;
          items: SchemeListItem[];
        }>(`/schemes${qs ? `?${qs}` : ''}`),
      () => getSchemesLocally(params)
    );
  },

  getFeaturedSchemes: () => {
    return withLocalFallback(
      () => request<SchemeListItem[]>('/schemes/featured'),
      () =>
        localStore
          .getSchemes()
          .filter((s) => s.is_active && s.data_confidence === 'verified_official')
          .slice(0, 6)
          .map(toSchemeListItem)
    );
  },

  getSchemeDetail: (identifier: string | number) => {
    return withLocalFallback(
      () => request<SchemeDetail>(`/schemes/${identifier}`),
      () => {
        const key = String(identifier);
        const found = localStore
          .getSchemes()
          .find((s) => String(s.id) === key || s.code === key);
        if (!found) {
          throw new Error(`Scheme with identifier '${identifier}' not found.`);
        }
        return found;
      }
    );
  },

  getFilterMetadata: () => {
    return withLocalFallback(
      () =>
        request<{
          states: string[];
          education_levels: string[];
          categories: string[];
          scheme_types: string[];
          benefit_types: string[];
          application_statuses: string[];
          authorities: Array<{ id: number; name: string; code: string; level: string }>;
        }>('/schemes/metadata/filters'),
      () => FILTER_METADATA
    );
  },

  // Eligibility Engine Check
  checkEligibility: (profile: StudentProfileInput) => {
    return withLocalFallback(
      () =>
        request<EligibilityCheckResponse>('/eligibility/check', {
          method: 'POST',
          body: JSON.stringify(profile),
        }),
      () => evaluateEligibilityLocally(profile, localStore.getSchemes())
    );
  },

  // Auth (login only — admin accounts are created strictly via CLI)
  isLocalAdminConfigured: () => localStore.isAdminConfigured(),

  login: async (email: string, password: string) => {
    const res = await withLocalFallback(
      () =>
        request<{ access_token: string; token_type: string; user: User }>(
          '/auth/login',
          {
            method: 'POST',
            body: JSON.stringify({ email, password }),
          }
        ),
      () => localStore.login(email, password)
    );
    if (res.access_token) {
      safeLocalStorage.setItem('scheme_admin_token', res.access_token);
      safeLocalStorage.setItem('scheme_admin_user', JSON.stringify(res.user));
    }
    return res;
  },

  logout: () => {
    localStore.logout();
  },

  getCurrentUser: () => {
    const token = safeLocalStorage.getItem('scheme_admin_token');
    if (token?.startsWith('local_')) {
      return Promise.resolve(localStore.getCurrentUser());
    }
    return withLocalFallback(
      () => request<User>('/auth/me'),
      () => localStore.getCurrentUser()
    );
  },

  // Admin APIs (works with backend API or local browser mode)
  getAdminStats: () => {
    return withLocalFallback(
      () => request<DashboardStats>('/admin/stats'),
      () => localStore.getAdminStats()
    );
  },

  getAdminSchemes: () => {
    return withLocalFallback(
      () => request<SchemeListItem[]>('/admin/schemes'),
      () => localStore.getAdminSchemes()
    );
  },

  createScheme: (schemeData: any) => {
    return withLocalFallback(
      () =>
        request<SchemeDetail>('/admin/schemes', {
          method: 'POST',
          body: JSON.stringify(schemeData),
        }),
      () => localStore.createScheme(schemeData)
    );
  },

  updateScheme: (schemeId: number, schemeData: any) => {
    return withLocalFallback(
      () =>
        request<SchemeDetail>(`/admin/schemes/${schemeId}`, {
          method: 'PUT',
          body: JSON.stringify(schemeData),
        }),
      () => localStore.updateScheme(schemeId, schemeData)
    );
  },

  deleteScheme: (schemeId: number) => {
    return withLocalFallback(
      () =>
        request<{ message: string }>(`/admin/schemes/${schemeId}`, {
          method: 'DELETE',
        }),
      () => localStore.deleteScheme(schemeId)
    );
  },

  verifyScheme: (
    schemeId: number,
    data: { data_confidence: string; verified_notes?: string }
  ) => {
    return withLocalFallback(
      () =>
        request<SchemeDetail>(`/admin/schemes/${schemeId}/verify`, {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      () => localStore.verifyScheme(schemeId, data)
    );
  },

  addSchemeRule: (schemeId: number, ruleData: any) => {
    return withLocalFallback(
      () =>
        request<any>(`/admin/schemes/${schemeId}/rules`, {
          method: 'POST',
          body: JSON.stringify(ruleData),
        }),
      () => localStore.addSchemeRule(schemeId, ruleData)
    );
  },

  deleteSchemeRule: (ruleId: number) => {
    return withLocalFallback(
      () =>
        request<{ message: string }>(`/admin/rules/${ruleId}`, {
          method: 'DELETE',
        }),
      () => localStore.deleteSchemeRule(ruleId)
    );
  },

  getAuditLogs: (limit: number = 50) => {
    return withLocalFallback(
      () => request<AuditLog[]>(`/admin/audit-logs?limit=${limit}`),
      () => localStore.getAuditLogs(limit)
    );
  },

  resetLocalData: () => localStore.resetSchemesToDefault(),
  exportLocalSchemesJson: () => localStore.exportSchemesJson(),
};
