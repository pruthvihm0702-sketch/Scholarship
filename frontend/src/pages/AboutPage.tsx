import React from 'react';
import { Award, Shield, CheckCircle2, BookOpen, Landmark } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-xl flex items-center justify-center mx-auto">
          <Award className="w-7 h-7" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">About the Eligibility Discovery Platform</h1>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto">
          Empowering students across India to discover scholarships and welfare schemes with transparency, zero tracking, and deterministic rules.
        </p>
      </div>

      <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm space-y-6 text-sm text-slate-700 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900">Our Purpose</h2>
        <p>
          Every year, thousands of crores of rupees in government educational welfare and merit-cum-means scholarships go underutilized simply because eligible students are unaware of the criteria or find official guidelines complex and fragmented across different ministerial portals.
        </p>
        <p>
          The <strong>Scholarship & Government Scheme Eligibility Checker</strong> was designed to bridge this gap. We provide a single, clean, accessible interface where students can test their demographic, academic, and financial background against published government criteria.
        </p>

        <h2 className="text-xl font-bold text-slate-900 pt-4">Core Principles</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <CheckCircle2 className="w-4 h-4 text-teal-600" />
              <span>Deterministic Rule Matching</span>
            </div>
            <p className="text-xs text-slate-600">
              We never use opaque AI guesses to determine eligibility. Every decision is based on verified mathematical and relational criteria (thresholds, states, categories).
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Shield className="w-4 h-4 text-teal-600" />
              <span>Zero Sensitive Data Storage</span>
            </div>
            <p className="text-xs text-slate-600">
              We do not collect Aadhaar numbers, bank accounts, parent phone numbers, or passwords. Your questionnaire answers are processed in-memory and are never stored.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Landmark className="w-4 h-4 text-teal-600" />
              <span>Authoritative Source Transparency</span>
            </div>
            <p className="text-xs text-slate-600">
              Every scheme displays the official government portal URL, guidelines PDF, and the exact date it was verified against live gazettes.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <BookOpen className="w-4 h-4 text-teal-600" />
              <span>Criterion-by-Criterion Explanations</span>
            </div>
            <p className="text-xs text-slate-600">
              You receive a transparent breakdown of why you matched or failed each condition, so you understand your rights and document requirements.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-center">
          <Link
            to="/check"
            className="px-6 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm transition"
          >
            Start Your Eligibility Check
          </Link>
        </div>
      </div>
    </div>
  );
};
