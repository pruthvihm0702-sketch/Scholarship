import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QuestionnairePage } from '../pages/QuestionnairePage';

describe('QuestionnairePage', () => {
  it('renders step 1 with education level selection and advances', () => {
    render(
      <BrowserRouter>
        <QuestionnairePage />
      </BrowserRouter>
    );

    expect(screen.getByText(/Step 1: Current Education & Course/i)).toBeInTheDocument();
    expect(screen.getByText(/Education Level/i)).toBeInTheDocument();

    const continueBtn = screen.getByRole('button', { name: /continue/i });
    expect(continueBtn).toBeInTheDocument();

    // Click continue to proceed to Step 2
    fireEvent.click(continueBtn);
    expect(screen.getByText(/Step 2: Domicile & Social Category/i)).toBeInTheDocument();
  });
});
