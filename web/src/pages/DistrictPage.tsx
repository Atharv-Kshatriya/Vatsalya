import React from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { Clock, Landmark, ArrowLeft, ShieldAlert } from 'lucide-react';

export const DistrictPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-12 md:py-16">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Back link */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary rounded p-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          {/* Planned Badge & Header */}
          <div className="bg-surface rounded-[28px] border border-line shadow-card p-8 md:p-12 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-[var(--role-district-bg)] text-[var(--role-district-fg)] flex items-center justify-center mx-auto">
              <Landmark className="w-8 h-8" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-peach text-accent-text text-sm font-semibold">
              <Clock className="w-4 h-4" />
              <span>Planned Feature</span>
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary-deep tracking-tight">
              For District & Taluka Admins
            </h1>

            <p className="text-ink text-base sm:text-lg leading-relaxed max-w-xl mx-auto">
              This feature is currently in design and planning. It is not available in the VATSALYA Lite release.
            </p>

            <div className="p-6 rounded-[20px] bg-cream/70 border border-line text-left space-y-3">
              <h2 className="font-display font-semibold text-base text-primary-deep">
                Planned Capabilities
              </h2>
              <ul className="text-sm text-ink-muted space-y-2 list-disc list-inside">
                <li>Aggregated corridor coverage across seasonal agricultural migration hubs.</li>
                <li>Taluka-level foundational learning progress indicators.</li>
                <li>Coordination with District Child Protection Units (DCPU) and Taluka education officers.</li>
              </ul>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm transition-colors min-h-[48px]"
              >
                <span>Return to Home</span>
              </Link>
              <Link
                to="/safety"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border-2 border-primary text-primary hover:bg-mint font-semibold text-sm transition-colors min-h-[48px]"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Safeguarding & Safety</span>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-cream border-t border-line py-6 px-4 text-center text-sm text-ink-muted">
        <div className="max-w-[1280px] mx-auto">
          <p>© {new Date().getFullYear()} VATSALYA Platform. Built for community-led child welfare in Maharashtra.</p>
        </div>
      </footer>
    </div>
  );
};
