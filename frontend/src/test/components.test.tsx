import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConfidenceBadge } from '../components/common/ConfidenceBadge';
import { StatusBadge } from '../components/common/StatusBadge';

describe('ConfidenceBadge', () => {
  it('renders official verified badge', () => {
    render(<ConfidenceBadge confidence="verified_official" />);
    expect(screen.getByText('Official Verified')).toBeInTheDocument();
  });

  it('renders demo/unverified badge', () => {
    render(<ConfidenceBadge confidence="demo_unverified" showDetails />);
    expect(screen.getByText('Demo / Unverified — Not for decisions')).toBeInTheDocument();
  });
});

describe('StatusBadge', () => {
  it('renders open application status', () => {
    render(<StatusBadge status="open" />);
    expect(screen.getByText('● Applications Open')).toBeInTheDocument();
  });

  it('renders upcoming status', () => {
    render(<StatusBadge status="upcoming" />);
    expect(screen.getByText('Upcoming Window')).toBeInTheDocument();
  });

  it('renders closed status', () => {
    render(<StatusBadge status="closed" />);
    expect(screen.getByText('Applications Closed')).toBeInTheDocument();
  });
});
