import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ExternalLink, Award, Lock } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Column 1: About & Mission */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-base">
              <Award className="w-5 h-5 text-teal-400" />
              <span>Scholarship Checker</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              A transparent, deterministic rule-based portal helping Indian students discover Central and State government scholarships and welfare schemes.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 text-xs text-emerald-400 border border-slate-700">
              <Shield className="w-3.5 h-3.5" />
              <span>Zero Personal Data Retention</span>
            </div>
          </div>

          {/* Column 2: Official Portals */}
          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">Official Portals</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://scholarships.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-teal-400 transition"
                >
                  <span>National Scholarship Portal (NSP)</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://ssp.postmatric.karnataka.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-teal-400 transition"
                >
                  <span>Karnataka State Scholarship Portal (SSP)</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.aicte-india.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-teal-400 transition"
                >
                  <span>AICTE Schemes Portal</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://online-inspire.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-teal-400 transition"
                >
                  <span>DST INSPIRE Portal</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Platform Resources */}
          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">Information & Policy</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/methodology" className="hover:text-teal-400 transition">
                  Deterministic Rule Methodology
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-teal-400 transition">
                  About the Platform
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-teal-400 transition">
                  Privacy Policy & Data Ethics
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-teal-400 transition">
                  Contact & Feedback
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-teal-400 transition inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  <span>Admin Sign In</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Important Public Disclaimer */}
          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">Authoritative Disclaimer</h4>
            <p className="text-xs text-slate-400 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800">
              <strong className="text-slate-300">Notice:</strong> This web application is an informational tool and does not disburse funds or grant legal rights. Final eligibility decisions, verification of certificates, and payment disbursements are exclusively conducted by the respective scheme authority.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-4">
          <p>© {CURRENT_YEAR} Scholarship & Government Scheme Eligibility Checker. Built for student discovery across India.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:underline">Privacy</Link>
            <span>•</span>
            <Link to="/methodology" className="hover:underline">Methodology</Link>
            <span>•</span>
            <Link to="/contact" className="hover:underline">Feedback</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
