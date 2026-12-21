import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Award, Compass, Menu, X, Lock } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Check Eligibility', path: '/check', highlight: true },
    { name: 'Schemes Directory', path: '/schemes' },
    { name: 'Methodology', path: '/methodology' },
    { name: 'About', path: '/about' },
    { name: 'Privacy Policy', path: '/privacy' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 text-white shadow-md">
      {/* Top micro-bar with government education portal identity */}
      <div className="bg-slate-950 text-slate-300 text-xs px-4 py-1.5 flex justify-between items-center border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>Official Criteria Guidance Initiative • Deterministic Public Information System</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline">Academic Year 2025–2026</span>
          <Link
            to="/admin/login"
            className="flex items-center gap-1 text-slate-300 hover:text-teal-400 transition-colors"
            title="Administrator Sign In"
          >
            <Lock className="w-3 h-3" />
            <span>Admin Portal</span>
          </Link>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center text-white shadow-md group-hover:bg-teal-500 transition-all">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-base sm:text-lg tracking-tight text-white flex items-center gap-1.5">
                <span>Scholarship & Scheme Checker</span>
              </div>
              <p className="text-xs text-teal-400/90 font-medium hidden sm:block">
                Central & State Welfare Scheme Discovery for Students in India
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              if (link.highlight) {
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="ml-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-semibold bg-teal-600 text-white hover:bg-teal-500 transition shadow-sm"
                  >
                    <Compass className="w-4 h-4" />
                    <span>{link.name}</span>
                  </Link>
                );
              }
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? 'bg-slate-800 text-teal-400'
                      : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Mobile hamburger button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  link.highlight
                    ? 'bg-teal-600 text-white font-semibold my-2 text-center'
                    : active
                    ? 'bg-slate-800 text-teal-400'
                    : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-800">
            <Link
              to="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-slate-300 hover:text-white text-sm"
            >
              <Lock className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
