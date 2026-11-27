import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from './App';
import { TOTAL_SKILL_COUNT } from './data/resumeData';

describe('Pratham Sharma Portfolio App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    // Mock GitHub API offline fallback cleanly by default
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('Network disabled in test')))
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    document.documentElement.classList.remove('light-theme');
    document.documentElement.setAttribute('data-kyber', 'cyan');
  });

  it('renders complete authentic resume content across all sections', async () => {
    render(<App />);

    // Hero & contact identity + site lightning P logo
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Pratham Sharma');
    expect(screen.getByAltText(/Pratham Sharma Lightning P Logo/i)).toHaveAttribute('src', '/logo.png');
    expect(screen.getAllByText(/109pratham77@gmail\.com/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+91 6283367123/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Ludhiana, India/i).length).toBeGreaterThan(0);

    // Education (both Thapar degrees)
    expect(
      screen.getByRole('heading', {
        name: /Bachelor of Technology \(B\.Tech\) in Electronics Instrumentation and Control/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /Minor in Computer Science & Engineering/i,
      })
    ).toBeInTheDocument();

    // Experience (India Space Lab)
    expect(
      screen.getByRole('heading', {
        name: /Indian Space Lab Summer Internship & Technical Training Program 2026/i,
      })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/CanSat/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/SimScale/i).length).toBeGreaterThan(0);

    // Projects (all 4)
    expect(
      screen.getByRole('heading', {
        name: /Master–Slave Teleoperation of a 3-DOF Delta Parallel Robot/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /XAI Autonomous Rover and Robotic Arm for Disease and Pest Detection In Crops/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /Drone Flight Technology Bootcamp/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /Quantum Machine Learning – Quantum SVM, KNN and Neural Network Implementations/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByAltText(/3-DOF Delta parallel robot/i)).toHaveAttribute(
      'src',
      '/projects/delta-robot.jpg'
    );
    expect(screen.getByAltText(/Six-wheel rocker-bogie autonomous agricultural rover/i)).toHaveAttribute(
      'src',
      '/projects/xai-rover.jpg'
    );
    expect(screen.getByAltText(/Custom carbon-fiber autonomous quadcopter UAV/i)).toHaveAttribute(
      'src',
      '/projects/drone-dfta.jpg'
    );
    expect(screen.getByAltText(/Quantum processor visualization/i)).toHaveAttribute(
      'src',
      '/projects/quantum-ml.jpg'
    );

    // Achievement & Certifications
    expect(
      screen.getByRole('heading', { name: /Award of Honor — Bootcamp On DFTA/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Python For Data Science/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /FDP Quantum Machine Learning/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Certified IOS And Android Developer/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Certified Game Developer/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Certified UI\/UX Designer/i })
    ).toBeInTheDocument();

    // GitHub gracefully falls back to verified real repo snapshot when API is rate-limited/offline
    await waitFor(() => {
      expect(screen.getByText(/VERIFIED SNAPSHOT/i)).toBeInTheDocument();
    });
    expect(screen.getByText('Portfolio_Pratham_V5')).toBeInTheDocument();
    expect(screen.getByText('StockLedgerV1')).toBeInTheDocument();
  });

  it('filters projects by domain and opens/closes the project inspection modal', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/VERIFIED SNAPSHOT/i)).toBeInTheDocument());

    // Filter to Quantum
    fireEvent.click(screen.getByRole('tab', { name: 'Quantum' }));
    expect(
      screen.getByRole('heading', { name: /Quantum Machine Learning – Quantum SVM/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: /Master–Slave Teleoperation of a 3-DOF Delta Parallel Robot/i,
      })
    ).not.toBeInTheDocument();

    // Open View Details modal, confirm body scroll lock + Escape dismissal & focus restore
    const inspectBtn = screen.getByRole('button', { name: /View Details/i });
    fireEvent.click(inspectBtn);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');

    // Open again and verify explicit close button
    fireEvent.click(inspectBtn);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close project details modal/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Restore All
    fireEvent.click(screen.getByRole('tab', { name: 'All' }));
    expect(
      screen.getByRole('heading', {
        name: /Master–Slave Teleoperation of a 3-DOF Delta Parallel Robot/i,
      })
    ).toBeInTheDocument();
  });

  it('filters technical skills via search input and handles empty search results', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/VERIFIED SNAPSHOT/i)).toBeInTheDocument());

    const search = screen.getByLabelText(/Filter technical skills/i);
    expect(screen.getByText(`SHOWING ${TOTAL_SKILL_COUNT} / ${TOTAL_SKILL_COUNT} SKILLS`)).toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'STM32' } });
    expect(screen.getByText(`SHOWING 1 / ${TOTAL_SKILL_COUNT} SKILLS`)).toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'nonexistent-module-xyz' } });
    expect(screen.getByText(/No skills matched/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset Filter/i }));
    expect(screen.getByText(`SHOWING ${TOTAL_SKILL_COUNT} / ${TOTAL_SKILL_COUNT} SKILLS`)).toBeInTheDocument();
  });

  it('switches accent color themes, dismisses dropdown on outside click, toggles light mode & HUD collapse/shatter', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/VERIFIED SNAPSHOT/i)).toBeInTheDocument());

    // Open accent menu and verify outside pointerdown closes it
    const accentBtn = screen.getByRole('button', { name: /Change accent color theme/i });
    fireEvent.click(accentBtn);
    expect(screen.getByRole('menu', { name: /Accent color themes/i })).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('menu', { name: /Accent color themes/i })).not.toBeInTheDocument();

    // Switch accent theme to Crimson Red
    fireEvent.click(accentBtn);
    fireEvent.click(screen.getByRole('menuitemradio', { name: /Crimson Red/i }));
    expect(document.documentElement.getAttribute('data-kyber')).toBe('crimson');

    // Toggle Light theme
    fireEvent.click(screen.getByRole('button', { name: /Switch to light mode/i }));
    expect(document.documentElement.classList.contains('light-theme')).toBe(true);

    // Toggle 3D Polygon Shatter button
    const shatterBtn = screen.getByRole('button', { name: /^SHATTER$/i });
    fireEvent.click(shatterBtn);
    expect(screen.getByRole('button', { name: /^REASSEMBLE$/i })).toBeInTheDocument();

    // Minimize and re-expand HUD
    fireEvent.click(screen.getByRole('button', { name: /Minimize 3D Polygon HUD/i }));
    expect(screen.getByRole('button', { name: /Expand 3D Polygon HUD/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Expand 3D Polygon HUD/i }));
    expect(screen.getByRole('button', { name: /^REASSEMBLE$/i })).toBeInTheDocument();
  });

  it('validates empty contact message and malformed email gracefully', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/VERIFIED SNAPSHOT/i)).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /Send via Mail Client/i }));
    expect(
      screen.getByText(/Please enter a message before sending/i)
    ).toBeInTheDocument();

    const emailInput = screen.getByPlaceholderText(/you@organization\.com/i);
    fireEvent.change(emailInput, { target: { value: 'not-an-email' } });
    fireEvent.click(screen.getByRole('button', { name: /Send via Mail Client/i }));
    expect(
      screen.getByText(/Please provide a valid email address/i)
    ).toBeInTheDocument();
  });

  it('activates the mouse highlight spotlight and cursor tip on pointer movement', async () => {
    const { container } = render(<App />);
    await waitFor(() => expect(screen.getByText(/VERIFIED SNAPSHOT/i)).toBeInTheDocument());

    const spotlight = container.querySelector('.mouse-spotlight') as HTMLElement;
    const tipCore = container.querySelector('.mouse-tip-core') as HTMLElement;
    expect(spotlight).toBeTruthy();
    expect(tipCore).toBeTruthy();

    window.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 240, clientY: 180, bubbles: true })
    );
    expect(spotlight.classList.contains('is-visible')).toBe(true);
    expect(spotlight.style.getPropertyValue('--mx')).toBe('240px');
    expect(spotlight.style.getPropertyValue('--my')).toBe('180px');
    expect(tipCore.classList.contains('is-visible')).toBe(true);
  });
});
