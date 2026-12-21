import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Shield,
  GraduationCap,
  MapPin,
  IndianRupee,
  UserCheck,
  AlertCircle
} from 'lucide-react';
import type { StudentProfileInput } from '../types';
import { api } from '../api/client';
import { safeSessionStorage } from '../lib/safeStorage';

const STATES = [
  'Karnataka',
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Delhi',
  'Gujarat',
  'Haryana',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
  'Other / All-India'
];

const EDUCATION_LEVELS = [
  'Undergraduate (UG)',
  'Post-Matric (Class 11-12)',
  'Diploma / Polytechnic',
  'Postgraduate (PG)',
  'Ph.D / Research',
  'School (Class 9-10)'
];

const CATEGORIES = [
  'General',
  'OBC',
  'SC',
  'ST',
  'EWS',
  'Minority'
];

export const QuestionnairePage: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<StudentProfileInput>({
    domicile_state: 'Karnataka',
    education_level: 'Undergraduate (UG)',
    current_course: 'B.Tech / B.E.',
    current_year: 1,
    institution_type: 'Government',
    marks_percentage: 75,
    annual_family_income: 200000,
    social_category: 'OBC',
    gender: 'Female',
    disability_status: false,
    is_day_scholar_or_hosteller: 'Day Scholar',
    single_girl_child: false,
  });

  const updateField = (field: keyof StudentProfileInput, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number): boolean => {
    setError(null);
    if (step === 1) {
      if (!formData.education_level) {
        setError('Please select your current education level.');
        return false;
      }
      if (!formData.current_course?.trim()) {
        setError('Please enter your current course or degree name.');
        return false;
      }
    } else if (step === 2) {
      if (!formData.domicile_state) {
        setError('Please select your state of domicile.');
        return false;
      }
      if (!formData.social_category) {
        setError('Please select your applicable category.');
        return false;
      }
    } else if (step === 3) {
      if (formData.marks_percentage === undefined || formData.marks_percentage < 0 || formData.marks_percentage > 100) {
        setError('Please enter a valid marks percentage between 0 and 100.');
        return false;
      }
      if (formData.annual_family_income === undefined || formData.annual_family_income < 0) {
        setError('Please enter your annual family income.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
    }
  };

  const handleBack = () => {
    setError(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.checkEligibility(formData);
      // Store in sessionStorage (or in-memory fallback on restricted file:// origins)
      safeSessionStorage.setItem('eligibility_results', JSON.stringify(result));
      safeSessionStorage.setItem('student_profile', JSON.stringify(formData));
      navigate('/results', { state: { result, profile: formData } });
    } catch (err: any) {
      console.error('Eligibility check failed:', err);
      setError(err.message || 'Failed to evaluate eligibility. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const formatINR = (val?: number) => {
    if (val === undefined || val === null) return '₹0';
    return `₹${val.toLocaleString('en-IN')}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-semibold border border-teal-200">
          <Shield className="w-3.5 h-3.5 text-teal-600" />
          <span>Privacy Protected • No Aadhaar or Bank Account Required</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Student Eligibility Questionnaire
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Provide your academic and demographic details to evaluate your match against Indian Central and State government schemes.
        </p>
      </div>

      {/* Stepper Progress Bar */}
      <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between relative">
          {[
            { num: 1, label: 'Education', icon: GraduationCap },
            { num: 2, label: 'Domicile & Identity', icon: MapPin },
            { num: 3, label: 'Academic & Income', icon: IndianRupee },
            { num: 4, label: 'Review & Verify', icon: UserCheck },
          ].map((s, idx, arr) => {
            const isCompleted = currentStep > s.num;
            const isCurrent = currentStep === s.num;
            const Icon = s.icon;
            return (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center z-10">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                      isCompleted
                        ? 'bg-teal-600 text-white'
                        : isCurrent
                        ? 'bg-slate-900 text-white ring-4 ring-teal-100'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span
                    className={`text-xs mt-2 font-medium hidden sm:block ${
                      isCurrent ? 'text-slate-900 font-bold' : 'text-slate-500'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < arr.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 transition-all ${
                      currentStep > s.num ? 'bg-teal-600' : 'bg-slate-200'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Error alert if validation fails */}
      {error && (
        <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step Container */}
      <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        {/* Step 1: Education */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Step 1: Current Education & Course</h2>
              <p className="text-xs text-slate-500 mt-1">
                Tell us about your current academic enrollment to match level-specific grants.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Education Level <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.education_level}
                  onChange={(e) => updateField('education_level', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  {EDUCATION_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Course / Degree Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.current_course || ''}
                  onChange={(e) => updateField('current_course', e.target.value)}
                  placeholder="e.g. B.Tech Computer Science, MBBS, B.Sc, Class 11"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Current Year of Study
                </label>
                <select
                  value={formData.current_year || 1}
                  onChange={(e) => updateField('current_year', parseInt(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  {[1, 2, 3, 4, 5].map((yr) => (
                    <option key={yr} value={yr}>Year {yr} / Semester {yr * 2 - 1}-{yr * 2}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Institution Type
                </label>
                <select
                  value={formData.institution_type || 'Government'}
                  onChange={(e) => updateField('institution_type', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option value="Government">Government Institution</option>
                  <option value="Government-Aided">Government-Aided Private Institution</option>
                  <option value="Private">Private Un-Aided Institution</option>
                  <option value="Central University">Central University / Institute of National Importance (IIT/NIT/AIIMS)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Domicile & Demographics */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Step 2: Domicile & Social Category</h2>
              <p className="text-xs text-slate-500 mt-1">
                Government welfare and fee concessions are frequently targeted by State residency and social background.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  State of Domicile <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.domicile_state}
                  onChange={(e) => updateField('domicile_state', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  {STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                <p className="text-xs text-slate-500 mt-1">
                  Required for Karnataka SSP and state-specific scholarships.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Social Category <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.social_category}
                  onChange={(e) => updateField('social_category', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <p className="text-xs text-slate-500 mt-1">
                  Select SC, ST, OBC, EWS, or Minority if holding a valid certificate.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Gender
                </label>
                <select
                  value={formData.gender || 'Female'}
                  onChange={(e) => updateField('gender', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Transgender">Transgender</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
                <p className="text-xs text-slate-500 mt-1">
                  Relevant for girl-specific schemes such as AICTE Pragati.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Hostel Accommodation
                </label>
                <div className="flex gap-4 pt-2">
                  <label className="inline-flex items-center text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="hostel"
                      checked={formData.is_day_scholar_or_hosteller === 'Day Scholar'}
                      onChange={() => updateField('is_day_scholar_or_hosteller', 'Day Scholar')}
                      className="text-teal-600 focus:ring-teal-500"
                    />
                    <span className="ml-2">Day Scholar</span>
                  </label>
                  <label className="inline-flex items-center text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="hostel"
                      checked={formData.is_day_scholar_or_hosteller === 'Hosteller'}
                      onChange={() => updateField('is_day_scholar_or_hosteller', 'Hosteller')}
                      className="text-teal-600 focus:ring-teal-500"
                    />
                    <span className="ml-2">Hosteller</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Disability Voluntary Declaration */}
            <div className="pt-2 border-t border-slate-100">
              <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100 transition">
                <input
                  type="checkbox"
                  checked={formData.disability_status || false}
                  onChange={(e) => updateField('disability_status', e.target.checked)}
                  className="mt-1 h-4 w-4 rounded text-teal-600 focus:ring-teal-500"
                />
                <div className="text-xs">
                  <span className="font-semibold text-slate-800 block">
                    Voluntary: I have a certified benchmark disability (40% or more / UDID holder)
                  </span>
                  <span className="text-slate-500">
                    Checking this enables specialized allowances and central disability schemes under DEPwD (Ministry of Social Justice).
                  </span>
                </div>
              </label>
            </div>
          </div>
        )}

        {/* Step 3: Academic & Financial */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Step 3: Academic Performance & Family Income</h2>
              <p className="text-xs text-slate-500 mt-1">
                Enter your qualifying marks and gross family annual income for means-tested scholarship ceilings.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Qualifying Marks */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Qualifying Exam Percentage (%) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={formData.marks_percentage ?? ''}
                    onChange={(e) => updateField('marks_percentage', parseFloat(e.target.value) || 0)}
                    placeholder="e.g. 82.5"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                  <span className="absolute right-3.5 top-2.5 text-slate-400 text-sm font-semibold">%</span>
                </div>
                <p className="text-xs text-slate-500">
                  CSSS requires top 20th percentile (~80%+); INSPIRE SHE requires top 1% (~90%+).
                </p>
              </div>

              {/* Annual Family Income */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Annual Family Income (INR) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-slate-500 text-sm font-semibold">₹</span>
                  <input
                    type="number"
                    step="5000"
                    min="0"
                    value={formData.annual_family_income ?? ''}
                    onChange={(e) => updateField('annual_family_income', parseFloat(e.target.value) || 0)}
                    placeholder="e.g. 250000"
                    className="w-full pl-8 pr-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none font-medium"
                  />
                </div>
                <p className="text-xs text-emerald-700 font-medium">
                  Entered: {formatINR(formData.annual_family_income)} per annum
                </p>

                {/* Preset helpers */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    { label: '₹1.5 Lakh', val: 150000 },
                    { label: '₹2.5 Lakh (SSP/SC/ST)', val: 250000 },
                    { label: '₹4.5 Lakh (CSSS)', val: 450000 },
                    { label: '₹8.0 Lakh (Pragati)', val: 800000 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => updateField('annual_family_income', preset.val)}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 text-xs border border-slate-200 transition"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review Step */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Step 4: Review Your Profile Before Evaluation</h2>
              <p className="text-xs text-slate-500 mt-1">
                Please verify your details. Our deterministic rule engine will evaluate these against all active scheme rules.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block uppercase font-medium">Education Level</span>
                <span className="font-semibold text-slate-900 text-sm">{formData.education_level}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-medium">Course / Program</span>
                <span className="font-semibold text-slate-900 text-sm">{formData.current_course || 'Not specified'}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-medium">Domicile State</span>
                <span className="font-semibold text-slate-900 text-sm">{formData.domicile_state}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-medium">Category</span>
                <span className="font-semibold text-slate-900 text-sm">{formData.social_category}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-medium">Qualifying Marks</span>
                <span className="font-semibold text-slate-900 text-sm">{formData.marks_percentage}%</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-medium">Annual Family Income</span>
                <span className="font-semibold text-emerald-800 text-sm">{formatINR(formData.annual_family_income)}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-medium">Gender</span>
                <span className="font-semibold text-slate-900 text-sm">{formData.gender || 'Not specified'}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-medium">Disability Status</span>
                <span className="font-semibold text-slate-900 text-sm">
                  {formData.disability_status ? 'Yes (Benchmark 40%+)' : 'No'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-medium">Accommodation</span>
                <span className="font-semibold text-slate-900 text-sm">{formData.is_day_scholar_or_hosteller}</span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 text-xs flex items-start gap-2.5">
              <Shield className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-semibold">Privacy & Determinism Guarantee:</strong>
                Your answers are processed directly in-memory and are never stored in a student database or shared with third parties. Evaluation results will clearly show the exact pass/fail reason for each government criterion.
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : (
            <div></div>
          )}

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-500 transition shadow-sm"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="inline-flex items-center gap-2 px-8 py-3 rounded-lg text-sm font-bold text-slate-950 bg-teal-400 hover:bg-teal-300 transition shadow-md disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                  <span>Evaluating Rules...</span>
                </>
              ) : (
                <>
                  <Compass className="w-4 h-4" />
                  <span>Evaluate My Eligibility</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
