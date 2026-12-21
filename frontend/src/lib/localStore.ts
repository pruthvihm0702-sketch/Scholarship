import type {
  AuditLog,
  DashboardStats,
  EligibilityRule,
  SchemeDetail,
  SchemeListItem,
  User,
} from '../types';
import { AUTHORITIES_DATA, SCHEMES_DATA, toSchemeListItem } from './schemesData';
import { LOCAL_ADMIN_CONFIG } from './localAdminConfig';
import { safeLocalStorage } from './safeStorage';

const KEYS = {
  session: 'scheme_local_session_v1',
  schemes: 'scheme_local_schemes_v1',
  audits: 'scheme_local_audits_v1',
};

const DEFAULT_ITERATIONS = 10000;

// Minimal pure-JS SHA-256 (FIPS 180-4) so password verification works reliably
// even on file:// where Web Crypto (crypto.subtle) may be unavailable.
function sha256Hex(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      W[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

function randomHex(byteCount = 16): string {
  const bytes = new Uint8Array(byteCount);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < byteCount; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hashPassword(password: string, salt: string, iterations = DEFAULT_ITERATIONS): string {
  let digest = `${salt}:${password}`;
  for (let i = 0; i < iterations; i++) {
    digest = sha256Hex(`${salt}:${digest}:${i}`);
  }
  return digest;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function readJson<T>(key: string, fallback: T): T {
  const raw = safeLocalStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function cloneDefaultSchemes(): SchemeDetail[] {
  return JSON.parse(JSON.stringify(SCHEMES_DATA)) as SchemeDetail[];
}

function readSchemes(): SchemeDetail[] {
  const stored = readJson<SchemeDetail[] | null>(KEYS.schemes, null);
  if (stored && Array.isArray(stored)) return stored;
  return cloneDefaultSchemes();
}

function writeSchemes(schemes: SchemeDetail[]): void {
  safeLocalStorage.setItem(KEYS.schemes, JSON.stringify(schemes));
}

function readAudits(): AuditLog[] {
  return readJson<AuditLog[]>(KEYS.audits, []);
}

function appendAudit(entry: Omit<AuditLog, 'id' | 'timestamp'>): void {
  const logs = readAudits();
  const nextId = logs.reduce((max, l) => Math.max(max, l.id), 0) + 1;
  logs.unshift({
    ...entry,
    id: nextId,
    timestamp: new Date().toISOString(),
  });
  safeLocalStorage.setItem(KEYS.audits, JSON.stringify(logs.slice(0, 200)));
}

function getConfiguredUser(): User | null {
  if (!LOCAL_ADMIN_CONFIG) return null;
  return {
    id: 1,
    email: LOCAL_ADMIN_CONFIG.email,
    full_name: LOCAL_ADMIN_CONFIG.full_name,
    role: LOCAL_ADMIN_CONFIG.role,
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
    last_login: undefined,
  };
}

function requireLocalAdmin(): User {
  const configured = getConfiguredUser();
  if (!configured) {
    throw new Error(
      'No local admin account is configured. Run the CLI setup command first.'
    );
  }
  const session = readJson<{ token: string; email: string } | null>(KEYS.session, null);
  if (!session || session.email !== configured.email) {
    throw new Error('Could not validate credentials. Please sign in.');
  }
  return configured;
}

export const localStore = {
  getSchemes: (): SchemeDetail[] => readSchemes(),

  isAdminConfigured: (): boolean => LOCAL_ADMIN_CONFIG !== null,

  login: (
    identifierRaw: string,
    password: string
  ): { access_token: string; token_type: string; user: User } => {
    if (!LOCAL_ADMIN_CONFIG) {
      throw new Error(
        'No local admin account is configured yet. Create one using the terminal CLI command.'
      );
    }

    const identifier = identifierRaw.trim().toLowerCase();
    if (identifier !== LOCAL_ADMIN_CONFIG.email.trim().toLowerCase()) {
      throw new Error('Incorrect User ID / email or password.');
    }

    const candidateHash = hashPassword(
      password,
      LOCAL_ADMIN_CONFIG.salt,
      LOCAL_ADMIN_CONFIG.iterations || DEFAULT_ITERATIONS
    );
    if (!constantTimeEqual(candidateHash, LOCAL_ADMIN_CONFIG.password_hash)) {
      throw new Error('Incorrect User ID / email or password.');
    }

    const user = getConfiguredUser()!;
    user.last_login = new Date().toISOString();

    const token = `local_${randomHex(24)}`;
    safeLocalStorage.setItem(KEYS.session, JSON.stringify({ token, email: user.email }));
    safeLocalStorage.setItem('scheme_admin_token', token);
    safeLocalStorage.setItem('scheme_admin_user', JSON.stringify(user));

    appendAudit({
      admin_id: user.id,
      admin_email: user.email,
      action: 'LOGIN',
      entity_type: 'AUTH',
      details: 'Admin user signed in (local browser mode).',
    });

    return { access_token: token, token_type: 'bearer', user };
  },

  logout: () => {
    safeLocalStorage.removeItem(KEYS.session);
    safeLocalStorage.removeItem('scheme_admin_token');
    safeLocalStorage.removeItem('scheme_admin_user');
  },

  getCurrentUser: (): User => requireLocalAdmin(),

  getAdminStats: (): DashboardStats => {
    requireLocalAdmin();
    const schemes = readSchemes();
    return {
      total_schemes: schemes.length,
      active_schemes: schemes.filter((s) => s.is_active).length,
      verified_schemes: schemes.filter((s) => s.data_confidence === 'verified_official').length,
      demo_schemes: schemes.filter((s) => s.data_confidence === 'demo_unverified').length,
      open_applications: schemes.filter((s) => s.application_status === 'open').length,
      authorities_count: AUTHORITIES_DATA.length,
      rules_count: schemes.reduce((sum, s) => sum + (s.rules?.length || 0), 0),
    };
  },

  getAdminSchemes: (): SchemeListItem[] => {
    requireLocalAdmin();
    return [...readSchemes()].sort((a, b) => b.id - a.id).map(toSchemeListItem);
  },

  createScheme: (schemeData: any): SchemeDetail => {
    const admin = requireLocalAdmin();
    const schemes = readSchemes();
    const code = String(schemeData.code || '').trim();
    if (!code) {
      throw new Error('Scheme code is required.');
    }
    if (schemes.some((s) => s.code === code)) {
      throw new Error(`Scheme with code '${code}' already exists.`);
    }

    const authority =
      AUTHORITIES_DATA.find((a) => a.id === Number(schemeData.authority_id)) ||
      AUTHORITIES_DATA[0];
    const now = new Date().toISOString();
    const nextId = schemes.reduce((max, s) => Math.max(max, s.id), 0) + 1;

    const created: SchemeDetail = {
      id: nextId,
      code,
      title: String(schemeData.title || '').trim(),
      short_description: String(schemeData.short_description || '').trim(),
      full_description: schemeData.full_description || schemeData.short_description || '',
      authority,
      authority_name: authority.name,
      scheme_type: schemeData.scheme_type || 'Central',
      state: schemeData.state || 'All-India',
      education_level: schemeData.education_level || 'All',
      target_categories: schemeData.target_categories || 'All',
      gender_eligibility: schemeData.gender_eligibility || 'All',
      max_annual_income:
        schemeData.max_annual_income !== null && schemeData.max_annual_income !== undefined
          ? Number(schemeData.max_annual_income)
          : undefined,
      min_percentage:
        schemeData.min_percentage !== null && schemeData.min_percentage !== undefined
          ? Number(schemeData.min_percentage)
          : undefined,
      benefit_type: schemeData.benefit_type || 'Composite',
      max_benefit_amount:
        schemeData.max_benefit_amount !== null && schemeData.max_benefit_amount !== undefined
          ? Number(schemeData.max_benefit_amount)
          : undefined,
      benefit_summary: schemeData.benefit_summary || 'See official portal for details.',
      application_status: schemeData.application_status || 'open',
      application_start_date: schemeData.application_start_date || undefined,
      application_end_date: schemeData.application_end_date || undefined,
      academic_year: schemeData.academic_year || '2025-2026',
      official_application_url: schemeData.official_application_url || '',
      official_source_url: schemeData.official_source_url || '',
      official_guidelines_url: schemeData.official_guidelines_url || undefined,
      data_confidence: schemeData.data_confidence || 'demo_unverified',
      last_verified_date: now,
      verifier_notes: schemeData.verifier_notes || undefined,
      exclusions: schemeData.exclusions || undefined,
      application_steps: schemeData.application_steps || undefined,
      is_active: schemeData.is_active !== false,
      created_at: now,
      updated_at: now,
      rules: [],
      benefits: [],
      documents: [],
    };

    schemes.push(created);
    writeSchemes(schemes);

    appendAudit({
      admin_id: admin.id,
      admin_email: admin.email,
      action: 'CREATE',
      entity_type: 'SCHEME',
      entity_id: created.id,
      entity_code: created.code,
      details: `Created scheme '${created.title}' (${created.code}).`,
    });

    return created;
  },

  updateScheme: (schemeId: number, schemeData: any): SchemeDetail => {
    const admin = requireLocalAdmin();
    const schemes = readSchemes();
    const idx = schemes.findIndex((s) => s.id === schemeId);
    if (idx === -1) throw new Error('Scheme not found.');

    const updated: SchemeDetail = {
      ...schemes[idx],
      ...schemeData,
      updated_at: new Date().toISOString(),
    };
    schemes[idx] = updated;
    writeSchemes(schemes);

    appendAudit({
      admin_id: admin.id,
      admin_email: admin.email,
      action: 'UPDATE',
      entity_type: 'SCHEME',
      entity_id: updated.id,
      entity_code: updated.code,
      details: `Updated scheme fields: ${Object.keys(schemeData).join(', ')}.`,
    });

    return updated;
  },

  deleteScheme: (schemeId: number): { message: string } => {
    const admin = requireLocalAdmin();
    const schemes = readSchemes();
    const target = schemes.find((s) => s.id === schemeId);
    if (!target) throw new Error('Scheme not found.');

    writeSchemes(schemes.filter((s) => s.id !== schemeId));

    appendAudit({
      admin_id: admin.id,
      admin_email: admin.email,
      action: 'DELETE',
      entity_type: 'SCHEME',
      entity_id: target.id,
      entity_code: target.code,
      details: `Deleted scheme '${target.title}' (${target.code}).`,
    });

    return { message: `Scheme '${target.code}' deleted successfully.` };
  },

  verifyScheme: (
    schemeId: number,
    data: { data_confidence: string; verified_notes?: string }
  ): SchemeDetail => {
    const admin = requireLocalAdmin();
    const schemes = readSchemes();
    const idx = schemes.findIndex((s) => s.id === schemeId);
    if (idx === -1) throw new Error('Scheme not found.');

    const confidence =
      data.data_confidence === 'demo_unverified' ? 'demo_unverified' : 'verified_official';
    schemes[idx] = {
      ...schemes[idx],
      data_confidence: confidence,
      last_verified_date: new Date().toISOString(),
      verifier_notes: data.verified_notes || schemes[idx].verifier_notes,
      updated_at: new Date().toISOString(),
    };
    writeSchemes(schemes);

    appendAudit({
      admin_id: admin.id,
      admin_email: admin.email,
      action: 'VERIFY',
      entity_type: 'SCHEME',
      entity_id: schemes[idx].id,
      entity_code: schemes[idx].code,
      details: `Verified scheme. Confidence: ${confidence}. Notes: ${data.verified_notes || 'None'}.`,
    });

    return schemes[idx];
  },

  addSchemeRule: (schemeId: number, ruleData: any): EligibilityRule => {
    const admin = requireLocalAdmin();
    const schemes = readSchemes();
    const idx = schemes.findIndex((s) => s.id === schemeId);
    if (idx === -1) throw new Error('Scheme not found.');

    const allRuleIds = schemes.flatMap((s) => (s.rules || []).map((r) => r.id));
    const nextId = allRuleIds.reduce((max, id) => Math.max(max, id), 0) + 1;
    const rule: EligibilityRule = {
      id: nextId,
      scheme_id: schemeId,
      field_name: ruleData.field_name,
      operator: ruleData.operator,
      target_value: String(ruleData.target_value),
      is_mandatory: ruleData.is_mandatory !== false,
      condition_group: ruleData.condition_group || undefined,
      criterion_name: ruleData.criterion_name,
      description: ruleData.description,
      failure_message: ruleData.failure_message,
      missing_message: ruleData.missing_message || undefined,
      source_reference: ruleData.source_reference || undefined,
      rule_order: (schemes[idx].rules?.length || 0) + 1,
    };

    schemes[idx].rules = [...(schemes[idx].rules || []), rule];
    schemes[idx].updated_at = new Date().toISOString();
    writeSchemes(schemes);

    appendAudit({
      admin_id: admin.id,
      admin_email: admin.email,
      action: 'CREATE',
      entity_type: 'RULE',
      entity_id: rule.id,
      entity_code: schemes[idx].code,
      details: `Added rule '${rule.criterion_name}' (${rule.field_name} ${rule.operator} ${rule.target_value}) to ${schemes[idx].code}.`,
    });

    return rule;
  },

  deleteSchemeRule: (ruleId: number): { message: string } => {
    const admin = requireLocalAdmin();
    const schemes = readSchemes();
    let removed = false;
    for (const s of schemes) {
      const before = s.rules?.length || 0;
      s.rules = (s.rules || []).filter((r) => r.id !== ruleId);
      if (s.rules.length !== before) {
        removed = true;
        s.updated_at = new Date().toISOString();
      }
    }
    if (!removed) throw new Error('Rule not found.');
    writeSchemes(schemes);

    appendAudit({
      admin_id: admin.id,
      admin_email: admin.email,
      action: 'DELETE',
      entity_type: 'RULE',
      entity_id: ruleId,
      details: `Deleted rule ${ruleId}.`,
    });

    return { message: 'Rule deleted successfully.' };
  },

  getAuditLogs: (limit = 50): AuditLog[] => {
    requireLocalAdmin();
    return readAudits().slice(0, limit);
  },

  resetSchemesToDefault: () => {
    const admin = requireLocalAdmin();
    writeSchemes(cloneDefaultSchemes());
    appendAudit({
      admin_id: admin.id,
      admin_email: admin.email,
      action: 'RESET',
      entity_type: 'SYSTEM',
      details: 'Reset local browser schemes to default curated dataset.',
    });
  },

  exportSchemesJson: (): string => {
    requireLocalAdmin();
    return JSON.stringify(readSchemes(), null, 2);
  },
};
