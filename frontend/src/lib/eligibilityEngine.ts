import type {
  CriterionEvaluationResult,
  EligibilityCheckResponse,
  EligibilityRule,
  EligibilityStatus,
  SchemeDetail,
  SchemeEvaluationResult,
  StudentProfileInput,
} from '../types';
import { SCHEMES_DATA } from './schemesData';

const SCHEME_DISCLAIMER =
  'Final eligibility and award amounts are determined solely by the administering government authority upon document verification. This portal provides guidance based on published rules and does not guarantee approval.';

const RESPONSE_DISCLAIMER =
  'Eligibility assessment is conducted deterministically using published scheme criteria. Approval, verification of claims, and disbursement are strictly performed by the respective Government authorities.';

function normalizeValue(val: unknown): unknown {
  if (val === null || val === undefined) return null;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (
      (trimmed.startsWith('[') && trimmed.endsWith(']')) ||
      (trimmed.startsWith('{') && trimmed.endsWith('}'))
    ) {
      try {
        return JSON.parse(trimmed);
      } catch {
        // leave as string
      }
    }
    if (trimmed.toLowerCase() === 'true') return true;
    if (trimmed.toLowerCase() === 'false') return false;
    return trimmed;
  }
  return val;
}

function toNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

function opEquals(actual: unknown, target: unknown): boolean {
  const normAct = normalizeValue(actual);
  const normTar = normalizeValue(target);
  if (normAct === null) return false;
  if (typeof normAct === 'string' && typeof normTar === 'string') {
    return normAct.toLowerCase() === normTar.toLowerCase();
  }
  return normAct === normTar;
}

function opIn(actual: unknown, target: unknown): boolean {
  const normAct = normalizeValue(actual);
  const normTar = normalizeValue(target);
  if (normAct === null) return false;

  const actComp = typeof normAct === 'string' ? normAct.toLowerCase() : normAct;

  if (Array.isArray(normTar)) {
    const targets = normTar.map((t) => (typeof t === 'string' ? t.toLowerCase() : t));
    return targets.includes(actComp) || targets.includes('all') || targets.includes('any');
  }

  if (typeof normTar === 'string') {
    const targets = normTar
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    return (
      targets.includes(String(actComp)) || targets.includes('all') || targets.includes('any')
    );
  }

  return false;
}

function opBooleanEquals(actual: unknown, target: unknown): boolean {
  const normAct = normalizeValue(actual);
  const normTar = normalizeValue(target);
  if (normAct === null || normTar === null) return false;
  return Boolean(normAct) === Boolean(normTar);
}

const OPERATOR_MAP: Record<string, (actual: unknown, target: unknown) => boolean> = {
  equals: opEquals,
  '==': opEquals,
  eq: opEquals,
  not_equals: (a, t) => !opEquals(a, t),
  '!=': (a, t) => !opEquals(a, t),
  neq: (a, t) => !opEquals(a, t),
  in: opIn,
  not_in: (a, t) => !opIn(a, t),
  greater_than: (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na > nt;
  },
  '>': (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na > nt;
  },
  gt: (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na > nt;
  },
  greater_than_or_equal: (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na >= nt;
  },
  '>=': (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na >= nt;
  },
  gte: (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na >= nt;
  },
  less_than: (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na < nt;
  },
  '<': (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na < nt;
  },
  lt: (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na < nt;
  },
  less_than_or_equal: (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na <= nt;
  },
  '<=': (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na <= nt;
  },
  lte: (a, t) => {
    const na = toNumber(a);
    const nt = toNumber(t);
    return na !== null && nt !== null && na <= nt;
  },
  boolean_equals: opBooleanEquals,
  bool_eq: opBooleanEquals,
};

function formatDisplay(val: unknown): string {
  if (val === null || val === undefined) return 'Not provided';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (typeof val === 'number') {
    return val >= 1000 ? `₹${val.toLocaleString('en-IN')}` : String(val);
  }
  if (Array.isArray(val)) return val.join(', ');
  return String(val);
}

function evaluateRule(
  rule: EligibilityRule,
  actualValue: unknown
): CriterionEvaluationResult {
  if (actualValue === null || actualValue === undefined || actualValue === '') {
    return {
      rule_id: rule.id,
      field_name: rule.field_name,
      criterion_name: rule.criterion_name,
      status: 'UNKNOWN',
      is_mandatory: rule.is_mandatory,
      operator: rule.operator,
      expected_value: rule.target_value,
      actual_value: undefined,
      reason: rule.missing_message || `Information for '${rule.criterion_name}' was not provided.`,
      source_reference: rule.source_reference,
    };
  }

  const opFunc = OPERATOR_MAP[rule.operator.toLowerCase().trim()];
  if (!opFunc) {
    return {
      rule_id: rule.id,
      field_name: rule.field_name,
      criterion_name: rule.criterion_name,
      status: 'UNKNOWN',
      is_mandatory: rule.is_mandatory,
      operator: rule.operator,
      expected_value: rule.target_value,
      actual_value: actualValue,
      reason: `Unsupported operator '${rule.operator}' in rule specification.`,
      source_reference: rule.source_reference,
    };
  }

  const passed = opFunc(actualValue, rule.target_value);
  if (passed) {
    return {
      rule_id: rule.id,
      field_name: rule.field_name,
      criterion_name: rule.criterion_name,
      status: 'PASS',
      is_mandatory: rule.is_mandatory,
      operator: rule.operator,
      expected_value: rule.target_value,
      actual_value: actualValue,
      reason: `Met: Your '${rule.criterion_name}' (${formatDisplay(actualValue)}) matches the requirement.`,
      source_reference: rule.source_reference,
    };
  }

  const displayAct = formatDisplay(actualValue);
  const displayTar = formatDisplay(normalizeValue(rule.target_value));
  return {
    rule_id: rule.id,
    field_name: rule.field_name,
    criterion_name: rule.criterion_name,
    status: 'FAIL',
    is_mandatory: rule.is_mandatory,
    operator: rule.operator,
    expected_value: rule.target_value,
    actual_value: actualValue,
    reason:
      rule.failure_message ||
      `Does not meet requirement: Got ${displayAct}, expected ${rule.operator} ${displayTar}.`,
    source_reference: rule.source_reference,
  };
}

function evaluateScheme(
  scheme: SchemeDetail,
  profile: Record<string, unknown>
): SchemeEvaluationResult {
  const criterionResults: CriterionEvaluationResult[] = [];
  const missingInformation: string[] = [];
  const disqualifyingCriteria: string[] = [];

  const rules = scheme.rules || [];
  const groupedRules = new Map<string, EligibilityRule[]>();
  const ungroupedRules: EligibilityRule[] = [];

  for (const rule of rules) {
    const group = rule.condition_group?.trim();
    if (group) {
      const list = groupedRules.get(group) || [];
      list.push(rule);
      groupedRules.set(group, list);
    } else {
      ungroupedRules.push(rule);
    }
  }

  for (const rule of ungroupedRules) {
    const res = evaluateRule(rule, profile[rule.field_name]);
    criterionResults.push(res);
    if (res.status === 'FAIL' && res.is_mandatory) {
      disqualifyingCriteria.push(res.reason);
    } else if (res.status === 'UNKNOWN' && res.is_mandatory) {
      missingInformation.push(`${rule.criterion_name} (${res.reason})`);
    }
  }

  groupedRules.forEach((gRules, groupName) => {
    const groupResults = gRules.map((rule) => evaluateRule(rule, profile[rule.field_name]));
    const anyPassed = groupResults.some((r) => r.status === 'PASS');
    const allFailed = groupResults.every((r) => r.status === 'FAIL');

    if (anyPassed) {
      for (const r of groupResults) {
        if (r.status === 'PASS') {
          criterionResults.push(r);
        } else {
          criterionResults.push({
            ...r,
            status: 'NOT_APPLICABLE',
            reason: `Satisfied via alternative qualification in group '${groupName}'.`,
          });
        }
      }
    } else if (allFailed) {
      criterionResults.push(...groupResults);
      if (groupResults.some((r) => r.is_mandatory)) {
        disqualifyingCriteria.push(
          `Failed all alternative requirements in group '${groupName}'.`
        );
      }
    } else {
      criterionResults.push(...groupResults);
      if (groupResults.some((r) => r.is_mandatory)) {
        missingInformation.push(
          `Verification needed for alternative criteria in '${groupName}'.`
        );
      }
    }
  });

  const passedCount = criterionResults.filter((r) => r.status === 'PASS').length;
  const failedCount = criterionResults.filter((r) => r.status === 'FAIL').length;
  const unknownCount = criterionResults.filter((r) => r.status === 'UNKNOWN').length;

  let overallStatus: EligibilityStatus;
  let summaryReason: string;

  if (
    disqualifyingCriteria.length > 0 ||
    criterionResults.some((r) => r.is_mandatory && r.status === 'FAIL')
  ) {
    overallStatus = 'Does not meet listed criteria';
    summaryReason = `Does not meet ${disqualifyingCriteria.length || failedCount} mandatory criteria.`;
  } else if (
    missingInformation.length > 0 ||
    criterionResults.some((r) => r.is_mandatory && r.status === 'UNKNOWN')
  ) {
    overallStatus = 'Potential match — verification needed';
    summaryReason = `Potential match, but ${missingInformation.length || unknownCount} mandatory verification item(s) are missing.`;
  } else if (rules.length === 0) {
    overallStatus = 'Potential match — verification needed';
    summaryReason = 'Rule definitions are incomplete; manual verification on official portal required.';
  } else if (scheme.data_confidence === 'demo_unverified') {
    overallStatus = 'Potential match — verification needed';
    summaryReason =
      'Potential match based on rules, but scheme data is unverified demo data — check official portal.';
  } else {
    overallStatus = 'Meets listed criteria';
    summaryReason = `Meets all ${passedCount} published mandatory eligibility criteria.`;
  }

  return {
    scheme_id: scheme.id,
    scheme_code: scheme.code,
    scheme_title: scheme.title,
    authority_name: scheme.authority?.name || scheme.authority_name,
    scheme_type: scheme.scheme_type,
    state: scheme.state,
    overall_status: overallStatus,
    summary_reason: summaryReason,
    passed_criteria_count: passedCount,
    failed_criteria_count: failedCount,
    unknown_criteria_count: unknownCount,
    missing_information: missingInformation,
    disqualifying_criteria: disqualifyingCriteria,
    criterion_results: criterionResults,
    data_confidence: scheme.data_confidence,
    application_status: scheme.application_status,
    official_application_url: scheme.official_application_url,
    official_source_url: scheme.official_source_url,
    last_verified_date: scheme.last_verified_date,
    benefit_summary: scheme.benefit_summary,
    max_benefit_amount: scheme.max_benefit_amount,
    disclaimer: SCHEME_DISCLAIMER,
  };
}

export function evaluateEligibilityLocally(
  profile: StudentProfileInput,
  schemesInput?: SchemeDetail[]
): EligibilityCheckResponse {
  const profileRecord = profile as unknown as Record<string, unknown>;
  const activeSchemes = (schemesInput || SCHEMES_DATA).filter((s) => s.is_active);

  const meets: SchemeEvaluationResult[] = [];
  const potential: SchemeEvaluationResult[] = [];
  const doesNotMeet: SchemeEvaluationResult[] = [];

  for (const scheme of activeSchemes) {
    const result = evaluateScheme(scheme, profileRecord);
    if (result.overall_status === 'Meets listed criteria') {
      meets.push(result);
    } else if (result.overall_status === 'Potential match — verification needed') {
      potential.push(result);
    } else {
      doesNotMeet.push(result);
    }
  }

  const sortResults = (list: SchemeEvaluationResult[]) =>
    list.sort((a, b) => {
      const av = a.data_confidence === 'verified_official' ? 1 : 0;
      const bv = b.data_confidence === 'verified_official' ? 1 : 0;
      if (av !== bv) return bv - av;
      return (b.max_benefit_amount || 0) - (a.max_benefit_amount || 0);
    });

  sortResults(meets);
  sortResults(potential);
  sortResults(doesNotMeet);

  return {
    total_evaluated: activeSchemes.length,
    meets_criteria: meets,
    potential_matches: potential,
    does_not_meet: doesNotMeet,
    evaluated_at: new Date().toISOString(),
    profile_summary: {
      domicile_state: profile.domicile_state,
      education_level: profile.education_level,
      current_course: profile.current_course,
      social_category: profile.social_category,
      annual_family_income: profile.annual_family_income,
      marks_percentage: profile.marks_percentage,
      gender: profile.gender,
      disability_status: profile.disability_status,
    },
    disclaimer: RESPONSE_DISCLAIMER,
  };
}
