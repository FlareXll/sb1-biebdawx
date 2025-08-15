import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Home from '../../pages/Home';
import { supabase } from '../../lib/supabase';

// Mock Supabase
vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        in: vi.fn(() => ({ count: 'exact' })),
        eq: vi.fn(() => ({ count: 'exact' })),
        order: vi.fn(() => ({
          limit: vi.fn(() => Promise.resolve({ data: [], count: 0 }))
        }))
      }))
    }))
  }
}));

const HomeWrapper = () => (
  <BrowserRouter>
    <Home />
  </BrowserRouter>
);

describe('Home Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the hero section', async () => {
    render(<HomeWrapper />);
    
    expect(screen.getByText('Professional Virtual Trucking')).toBeInTheDocument();
    expect(screen.getByText(/Join our elite community/)).toBeInTheDocument();
    expect(screen.getByText('Join Our Fleet')).toBeInTheDocument();
  });

  it('displays stats cards', async () => {
    render(<HomeWrapper />);
    
    await waitFor(() => {
      expect(screen.getByText('Active Drivers')).toBeInTheDocument();
      expect(screen.getByText('Completed Deliveries')).toBeInTheDocument();
      expect(screen.getByText('Miles Driven')).toBeInTheDocument();
      expect(screen.getByText('Upcoming Events')).toBeInTheDocument();
    });
  });

  it('shows fleet gallery section', () => {
    render(<HomeWrapper />);
    
    expect(screen.getByText('Our Professional Fleet')).toBeInTheDocument();
    expect(screen.getByText(/Modern trucks maintained/)).toBeInTheDocument();
  });

  it('includes CTA section', () => {
    render(<HomeWrapper />);
    
    expect(screen.getByText('Ready to Hit the Road?')).toBeInTheDocument();
    expect(screen.getByText(/Join our professional team/)).toBeInTheDocument();
  });
});