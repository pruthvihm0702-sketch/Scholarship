import React from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import type { DataConfidence } from '../../types';

interface ConfidenceBadgeProps {
  confidence: DataConfidence;
  className?: string;
  showDetails?: boolean;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({ confidence, className = '', showDetails = false }) => {
  if (confidence === 'verified_official') {
    return (
      <span
        title="Verified from official government notification / gazette"
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 ${className}`}
      >
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>Official Verified</span>
      </span>
    );
  }

  return (
    <span
      title="Demo or unverified data — not intended for real application decisions"
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-300 ${className}`}
    >
      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
      <span>{showDetails ? 'Demo / Unverified — Not for decisions' : 'Demo Record'}</span>
    </span>
  );
};
