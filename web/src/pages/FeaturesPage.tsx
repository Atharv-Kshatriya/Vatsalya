import React from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import {
  FileText,
  Calendar,
  CheckCircle2,
  QrCode,
  ShieldAlert,
  BarChart3,
  WifiOff,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export const FeaturesPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 w-full max-w-[var(--container)] mx-auto px-4 sm:px-6 lg:px-[clamp(16px,4.5vw,72px)] py-10 lg:py-16">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-14">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--tint-sky)] text-[var(--color-info)] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Platform Capabilities</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-[var(--color-primary-deep)] tracking-tight">
            Features Built for the Field
          </h1>
          <p className="text-base sm:text-lg text-[var(--color-text-muted)] leading-relaxed">
            Every feature in VATSALYA is designed around one guiding truth: volunteers should never arrive at a settlement wondering what to teach or worrying about lost connectivity.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {/* Feature 1 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs space-y-3.5">
            <div className="w-12 h-12 rounded-xl bg-[var(--tint-mint)] text-[var(--color-primary)] flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
              Consent-First Enrollment
            </h2>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              Enforced at database trigger level. No child row can ever be created without an active, non-withdrawn consent record captured via spoken, written, or thumbprint agreement.
            </p>
            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--tint-mint)] text-[var(--color-primary)]">
              Operational
            </span>
          </div>

          {/* Feature 2 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs space-y-3.5">
            <div className="w-12 h-12 rounded-xl bg-[var(--tint-sky)] text-[var(--color-info)] flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
              Automatic Daily Lesson Plans
            </h2>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              Personalized 60-minute daily plans are synthesized automatically from previous assessment logs. Structured into welcome, warmup, core skill, practice, and wrapup.
            </p>
            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--tint-mint)] text-[var(--color-primary)]">
              Operational
            </span>
          </div>

          {/* Feature 3 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs space-y-3.5">
            <div className="w-12 h-12 rounded-xl bg-[var(--tint-peach)] text-[var(--color-accent-text)] flex items-center justify-center">
              <WifiOff className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
              Offline-First with Dexie
            </h2>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              Full local IndexedDB caching ensures teaching sessions, attendance, and progress logs can be submitted in sugarcane fields with zero cellular connectivity.
            </p>
            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--tint-mint)] text-[var(--color-primary)]">
              Operational
            </span>
          </div>

          {/* Feature 4 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs space-y-3.5">
            <div className="w-12 h-12 rounded-xl bg-[var(--tint-mint)] text-[var(--color-success)] flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
              30-Second Quick Log
            </h2>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              Volunteers record session attendance and 3-tap skill status (&ldquo;Needs help&rdquo;, &ldquo;Practising&rdquo;, &ldquo;Got it&rdquo;) in under half a minute with zero friction.
            </p>
            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--tint-mint)] text-[var(--color-primary)]">
              Operational
            </span>
          </div>

          {/* Feature 5 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs space-y-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#FDECEA] text-[var(--color-danger)] flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
              Urgent Safety Escalation
            </h2>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              One-touch emergency dial for Childline 1098 and 112, plus confidential safeguarding notification to appointed taluka leads with an SLA countdown.
            </p>
            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--tint-mint)] text-[var(--color-primary)]">
              Operational
            </span>
          </div>

          {/* Feature 6 */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs space-y-3.5">
            <div className="w-12 h-12 rounded-xl bg-[var(--tint-sky)] text-[var(--color-info)] flex items-center justify-center">
              <QrCode className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
              Printable Learning Passport
            </h2>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              When families move, child learning milestones travel with them on a high-contrast physical card containing random non-derivable case codes and QR verification.
            </p>
            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--tint-mint)] text-[var(--color-primary)]">
              Operational
            </span>
          </div>

          {/* Feature 7 (Planned) */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs space-y-3.5">
            <div className="w-12 h-12 rounded-xl bg-[var(--role-partner-bg)] text-[var(--role-partner-fg)] flex items-center justify-center">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
                Corridor Migration Tracking
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--tint-peach)] text-[var(--color-accent-text)]">
                Planned
              </span>
            </div>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              Inter-taluka child intake and handoff network across Western Maharashtra sugarcane corridors and brick kiln belts.
            </p>
          </div>

          {/* Feature 8 (Planned) */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs space-y-3.5">
            <div className="w-12 h-12 rounded-xl bg-[var(--role-district-bg)] text-[var(--role-district-fg)] flex items-center justify-center">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
                District Admin Telemetry
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--tint-peach)] text-[var(--color-accent-text)]">
                Planned
              </span>
            </div>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              Macro-level enrollment metrics, seasonal attendance heatmaps, and FLN baseline transition metrics for education officers.
            </p>
          </div>

          {/* Feature 9 (Planned) */}
          <div className="bg-[var(--color-surface)] p-7 rounded-[22px] border border-[var(--color-border)] shadow-xs space-y-3.5">
            <div className="w-12 h-12 rounded-xl bg-[var(--tint-mint)] text-[var(--color-primary)] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
                Voice Consent Capture
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--tint-peach)] text-[var(--color-accent-text)]">
                Planned
              </span>
            </div>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              Standardized audio consent recordings for non-literate guardians with encrypted local storage and privacy verification.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-[var(--color-surface)] p-8 sm:p-10 rounded-[26px] border border-[var(--color-border)] shadow-[var(--shadow-card)] text-center space-y-4">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)]">
            Explore the Volunteer Experience
          </h2>
          <p className="text-sm sm:text-base text-[var(--color-text-muted)] max-w-xl mx-auto">
            Experience how easy it is to teach, assess, and protect vulnerable children in the field.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to="/apply"
              className="px-6 py-3 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-sm shadow-md transition-all inline-flex items-center gap-2 min-h-[48px]"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/for-volunteers"
              className="px-6 py-3 rounded-full border-2 border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--tint-mint)] font-semibold text-sm transition-colors min-h-[48px] flex items-center"
            >
              For Volunteers Guide
            </Link>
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
