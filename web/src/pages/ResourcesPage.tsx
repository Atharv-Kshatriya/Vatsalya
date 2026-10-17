import React from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import {
  BookOpen,
  FileCheck,
  ShieldAlert,
  Download,
  HelpCircle,
  ExternalLink,
  PhoneCall,
  CheckCircle,
} from 'lucide-react';

export const ResourcesPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 w-full max-w-[var(--container)] mx-auto px-4 sm:px-6 lg:px-[clamp(16px,4.5vw,72px)] py-10 lg:py-16">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-14">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--tint-mint)] text-[var(--color-primary-deep)] text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5 text-[var(--color-primary)]" />
            <span>Community Toolkit</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-[var(--color-primary-deep)] tracking-tight">
            Field Resources & Guides
          </h1>
          <p className="text-base sm:text-lg text-[var(--color-text-muted)] leading-relaxed">
            Essential reference documents, safeguarding guidelines, and pedagogy toolkits for teaching volunteers, coordinators, and community partners across Maharashtra.
          </p>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {/* Resource 1 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[var(--tint-mint)] text-[var(--color-primary)] flex items-center justify-center">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
                Volunteer Code of Conduct
              </h2>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                Mandatory child safeguarding rules, two-adult rules in field settings, anti-discrimination guidelines, and reporting duties under POCSO.
              </p>
            </div>
            <Link
              to="/safety"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:underline pt-2"
            >
              <span>Read Safeguarding Rules</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>

          {/* Resource 2 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[var(--tint-sky)] text-[var(--color-info)] flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
                FLN Teaching Cards (Level 0–3)
              </h2>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                Foundational literacy (Devanagari phonics, word building) and numeracy (counting, single-digit operations, practical math) tailored for mixed-age cohorts.
              </p>
            </div>
            <Link
              to="/for-volunteers"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:underline pt-2"
            >
              <span>View Volunteer Guides</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>

          {/* Resource 3 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[var(--tint-peach)] text-[var(--color-accent-text)] flex items-center justify-center">
                <FileCheck className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
                Learning Passport Specimen
              </h2>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                Physical printed progress card specification. Uses high-contrast typography, offline-verifiable case codes, and zero sensitive child demographics.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-accent-text)] pt-2">
              <CheckCircle className="w-4 h-4" />
              <span>Available in Print Console</span>
            </span>
          </div>

          {/* Resource 4 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[var(--tint-mint)] text-[var(--color-success)] flex items-center justify-center">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
                Guardian Consent Scripts
              </h2>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                Bilingual spoken and thumbprint scripts in Marathi (मराठी) and English for explaining data protection and learning tracking to migrant parents.
              </p>
            </div>
            <Link
              to="/privacy"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:underline pt-2"
            >
              <span>View Privacy Commitments</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>

          {/* Resource 5 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#FDECEA] text-[var(--color-danger)] flex items-center justify-center">
                <PhoneCall className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
                Emergency Hotline Directory
              </h2>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                Immediate contact directory: Childline 1098, Emergency 112, Women Helpline 181, and District Child Protection Units across Maharashtra districts.
              </p>
            </div>
            <div className="flex gap-4 pt-2 text-sm font-bold">
              <a href="tel:1098" className="text-[var(--color-danger)] underline">Call 1098</a>
              <span className="text-[var(--color-border)]">|</span>
              <a href="tel:112" className="text-[var(--color-danger)] underline">Call 112</a>
            </div>
          </div>

          {/* Resource 6 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[var(--tint-sky)] text-[var(--color-info)] flex items-center justify-center">
                <Download className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
                Offline PWA Install Guide
              </h2>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                Step-by-step instructions for installing the VATSALYA web application as an offline progressive web app (PWA) on low-cost Android smartphones.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--tint-mint)] text-[var(--color-primary)] w-fit">
              Works On Chrome &amp; Firefox
            </span>
          </div>
        </div>
      </main>

      <footer className="w-full bg-[var(--color-bg)] border-t border-[var(--color-border)] py-6 px-4 text-center text-sm text-[var(--color-text-muted)]">
        <div className="max-w-[var(--container)] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} VATSALYA Platform. Community-Led Child Welfare.</p>
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:text-[var(--color-primary)]">Privacy</Link>
            <Link to="/safety" className="hover:text-[var(--color-primary)]">Safety</Link>
            <Link to="/resources" className="hover:text-[var(--color-primary)]">Resources</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
