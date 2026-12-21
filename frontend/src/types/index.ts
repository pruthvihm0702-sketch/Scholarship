export type DataConfidence = 'verified_official' | 'demo_unverified';

export type ApplicationStatus = 'open' | 'closed' | 'upcoming' | 'rolling' | 'unknown';

export interface Authority {
  id: number;
  name: string;
  code: string;
  level: string;
  state?: string;
  portal_url: string;
  description?: string;
  contact_email?: string;
  helpline_number?: string;
  created_at: string;
}

export interface Benefit {
  id: number;
  scheme_id: number;
  title: string;
  benefit_type: string;
  amount?: number;
  frequency: string;
  description: string;
}

export interface RequiredDocument {
  id: number;
  scheme_id: number;
  document_name: string;
  description?: string;
  is_mandatory: boolean;
  issuing_authority?: string;
}

export interface EligibilityRule {
  id: number;
  scheme_id: number;
  field_name: string;
  operator: string;
  target_value: string;
  is_mandatory: boolean;
  condition_group?: string;
  criterion_name: string;
  description: string;
  failure_message: string;
  missing_message?: string;
  source_reference?: string;
  rule_order: number;
}

export interface SchemeListItem {
  id: number;
  code: string;
  title: string;
  short_description: string;
  authority_name: string;
  scheme_type: string;
  state: string;
  education_level: string;
  target_categories: string;
  gender_eligibility: string;
  max_annual_income?: number;
  min_percentage?: number;
  benefit_type: string;
  max_benefit_amount?: number;
  benefit_summary: string;
  application_status: ApplicationStatus;
  application_end_date?: string;
  data_confidence: DataConfidence;
  last_verified_date: string;
  official_application_url: string;
  official_source_url: string;
  is_active: boolean;
}

export interface SchemeDetail extends SchemeListItem {
  full_description?: string;
  authority: Authority;
  application_start_date?: string;
  academic_year: string;
  official_guidelines_url?: string;
  verifier_notes?: string;
  exclusions?: string;
  application_steps?: string;
  created_at: string;
  updated_at: string;
  rules: EligibilityRule[];
  benefits: Benefit[];
  documents: RequiredDocument[];
}

export type CriterionStatus = 'PASS' | 'FAIL' | 'UNKNOWN' | 'NOT_APPLICABLE';

export type EligibilityStatus = 
  | 'Meets listed criteria'
  | 'Potential match — verification needed'
  | 'Does not meet listed criteria';

export interface CriterionEvaluationResult {
  rule_id?: number;
  field_name: string;
  criterion_name: string;
  status: CriterionStatus;
  is_mandatory: boolean;
  operator: string;
  expected_value: any;
  actual_value?: any;
  reason: string;
  source_reference?: string;
}

export interface SchemeEvaluationResult {
  scheme_id: number;
  scheme_code: string;
  scheme_title: string;
  authority_name: string;
  scheme_type: string;
  state: string;
  overall_status: EligibilityStatus;
  summary_reason: string;
  passed_criteria_count: number;
  failed_criteria_count: number;
  unknown_criteria_count: number;
  missing_information: string[];
  disqualifying_criteria: string[];
  criterion_results: CriterionEvaluationResult[];
  data_confidence: DataConfidence;
  application_status: ApplicationStatus;
  official_application_url: string;
  official_source_url: string;
  last_verified_date?: string;
  benefit_summary: string;
  max_benefit_amount?: number;
  disclaimer: string;
}

export interface StudentProfileInput {
  domicile_state: string;
  education_level: string;
  current_course?: string;
  current_year?: number;
  institution_type?: string;
  marks_percentage?: number;
  annual_family_income?: number;
  social_category: string;
  gender?: string;
  disability_status?: boolean;
  is_day_scholar_or_hosteller?: string;
  single_girl_child?: boolean;
  first_graduate?: boolean;
}

export interface EligibilityCheckResponse {
  total_evaluated: number;
  meets_criteria: SchemeEvaluationResult[];
  potential_matches: SchemeEvaluationResult[];
  does_not_meet: SchemeEvaluationResult[];
  evaluated_at: string;
  profile_summary: Record<string, any>;
  disclaimer: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'admin' | 'superadmin';
  is_active: boolean;
  created_at: string;
  last_login?: string;
}

export interface DashboardStats {
  total_schemes: number;
  active_schemes: number;
  verified_schemes: number;
  demo_schemes: number;
  open_applications: number;
  authorities_count: number;
  rules_count: number;
}

export interface AuditLog {
  id: number;
  admin_id?: number;
  admin_email: string;
  action: string;
  entity_type: string;
  entity_id?: number;
  entity_code?: string;
  details?: string;
  timestamp: string;
}
