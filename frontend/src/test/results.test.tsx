import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ResultsPage } from '../pages/ResultsPage';

const mockResults = {
  total_evaluated: 7,
  meets_criteria: [
    {
      scheme_id: 1,
      scheme_code: 'KA-SSP-SCST-POSTMATRIC',
      scheme_title: 'Post-Matric Scholarship for SC/ST Students (SSP Karnataka)',
      authority_name: 'State Scholarship Portal (SSP), Government of Karnataka',
      scheme_type: 'State',
      state: 'Karnataka',
      overall_status: 'Meets listed criteria',
      summary_reason: 'Meets all 3 published mandatory eligibility criteria.',
      passed_criteria_count: 3,
      failed_criteria_count: 0,
      unknown_criteria_count: 0,
      missing_information: [],
      disqualifying_criteria: [],
      criterion_results: [
        {
          rule_id: 1,
          field_name: 'domicile_state',
          criterion_name: 'Karnataka Domicile',
          status: 'PASS',
          is_mandatory: true,
          operator: 'in',
          expected_value: '["Karnataka"]',
          actual_value: 'Karnataka',
          reason: 'Met: Your Karnataka Domicile matches.',
          source_reference: 'Section 2.1'
        }
      ],
      data_confidence: 'verified_official',
      application_status: 'open',
      official_application_url: 'https://ssp.postmatric.karnataka.gov.in/',
      official_source_url: 'https://sw.karnataka.gov.in/',
      benefit_summary: '100% course tuition fee waiver',
      max_benefit_amount: 65000,
      disclaimer: 'Final eligibility is decided by the scheme authority.'
    }
  ],
  potential_matches: [],
  does_not_meet: [],
  evaluated_at: new Date().toISOString(),
  profile_summary: {},
  disclaimer: 'Final eligibility and award amounts are determined solely by the administering government authority.'
};

describe('ResultsPage', () => {
  beforeEach(() => {
    sessionStorage.setItem('eligibility_results', JSON.stringify(mockResults));
  });

  it('renders evaluation categories and criteria reasoning', () => {
    render(
      <BrowserRouter>
        <ResultsPage />
      </BrowserRouter>
    );

    expect(screen.getByText(/Your Eligibility Results & Reasoning/i)).toBeInTheDocument();
    expect(screen.getByText(/Post-Matric Scholarship for SC\/ST Students/i)).toBeInTheDocument();
    expect(screen.getByText(/Meets all 3 published mandatory eligibility criteria/i)).toBeInTheDocument();
  });
});
