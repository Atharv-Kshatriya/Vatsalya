import React from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { Heart, Compass, Sparkles, ArrowRight } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 w-full max-w-[var(--container)] mx-auto px-4 sm:px-6 lg:px-[clamp(16px,4.5vw,72px)] py-10 lg:py-16">
        {/* Hero Section */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--tint-mint)] text-[var(--color-primary-deep)] text-xs font-bold uppercase tracking-wider">
            <Heart className="w-3.5 h-3.5 text-[var(--color-primary)] fill-[var(--color-primary)]" />
            <span>Parental Love in Action</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-[var(--color-primary-deep)] tracking-tight">
            About VATSALYA
          </h1>
          <p className="text-base sm:text-lg text-[var(--color-text-muted)] leading-relaxed">
            <strong className="text-[var(--color-text)] font-semibold">VATSALYA</strong> (वात्सल्य — Sanskrit for parental love) is a community-led, volunteer-driven initiative dedicated to ensuring children in Maharashtra never stop learning when their families migrate for work.
          </p>
        </div>

        {/* Mission & Problem Statement Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-[var(--color-surface)] p-8 rounded-[24px] border border-[var(--color-border)] shadow-[var(--shadow-card)] space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[var(--tint-peach)] text-[var(--color-accent-text)] flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-2xl text-[var(--color-primary-deep)]">
              The Seasonal Migration Reality
            </h2>
            <p className="text-sm sm:text-base text-[var(--color-text)] leading-relaxed">
              Every October, hundreds of thousands of rural families in Maharashtra migrate to sugarcane harvesting belts and brick kiln clusters for 6 to 8 months. During this movement, children are frequently pulled from formal schooling, losing critical foundational literacy and numeracy (FLN) skills.
            </p>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              VATSALYA bridges this gap by deploying trained local community volunteers who set up daily informal learning cohorts right where migrant families live and work.
            </p>
          </div>

          <div className="bg-[var(--color-surface)] p-8 rounded-[24px] border border-[var(--color-border)] shadow-[var(--shadow-card)] space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[var(--tint-mint)] text-[var(--color-primary)] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-2xl text-[var(--color-primary-deep)]">
              Our Vision & Daily Learning Cycle
            </h2>
            <p className="text-sm sm:text-base text-[var(--color-text)] leading-relaxed">
              We believe a child’s right to education must travel with them. Our digital and paper-based model ensures continuous tracking without surveillance:
            </p>
            <ul className="text-sm text-[var(--color-text-muted)] space-y-2 list-disc list-inside">
              <li><strong className="text-[var(--color-text)]">Informed Guardian Consent:</strong> No record is ever created without verified guardian permission.</li>
              <li><strong className="text-[var(--color-text)]">Prepared Daily Lessons:</strong> Volunteers receive structured, offline 60-minute plans every morning.</li>
              <li><strong className="text-[var(--color-text)]">Portable Learning Passport:</strong> A physical card travels with the child across village borders.</li>
            </ul>
          </div>
        </div>

        {/* 4 Pillars */}
        <div className="mb-16">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)]">
              Our Non-Negotiable Standards
            </h2>
            <p className="text-sm text-[var(--color-text-muted)] mt-2">
              Architected specifically to protect vulnerable children under India&apos;s DPDP framework.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[var(--color-surface)] p-6 rounded-[20px] border border-[var(--color-border)] shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--tint-mint)] text-[var(--color-success)] flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="font-display font-semibold text-lg text-[var(--color-primary-deep)]">
                Minimal Data
              </h3>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                We never collect Aadhaar, religion, caste, biometrics, photos, or GPS tracks. Only first names or aliases and birth years.
              </p>
            </div>

            <div className="bg-[var(--color-surface)] p-6 rounded-[20px] border border-[var(--color-border)] shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--tint-sky)] text-[var(--color-info)] flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="font-display font-semibold text-lg text-[var(--color-primary-deep)]">
                Area Scoping
              </h3>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                Database-level Row Level Security (RLS) ensures volunteers see only children in their assigned village settlements.
              </p>
            </div>

            <div className="bg-[var(--color-surface)] p-6 rounded-[20px] border border-[var(--color-border)] shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--tint-peach)] text-[var(--color-accent-text)] flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="font-display font-semibold text-lg text-[var(--color-primary-deep)]">
                Offline First
              </h3>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                Works seamlessly in remote sugarcane fields with no mobile reception. Syncs automatically upon reconnect.
              </p>
            </div>

            <div className="bg-[var(--color-surface)] p-6 rounded-[20px] border border-[var(--color-border)] shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--tint-danger)] text-[var(--color-danger)] flex items-center justify-center font-bold">
                4
              </div>
              <h3 className="font-display font-semibold text-lg text-[var(--color-primary-deep)]">
                Urgent Safeguarding
              </h3>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                One-tap direct dial to Childline 1098 and Emergency 112 is always visible on every volunteer screen.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-r from-[var(--tint-mint)] to-[var(--tint-sky)] p-8 sm:p-12 rounded-[28px] border border-[var(--color-border)] text-center space-y-4">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)]">
            Ready to Support Grassroots Education?
          </h2>
          <p className="text-sm sm:text-base text-[var(--color-text)] max-w-xl mx-auto">
            Apply to become a teaching volunteer or coordinate a cohort in your taluka.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to="/apply"
              className="px-7 py-3 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-sm shadow-md transition-all inline-flex items-center gap-2 min-h-[48px]"
            >
              <span>Join as a Volunteer</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/for-volunteers"
              className="px-6 py-3 rounded-full border-2 border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-surface)] font-semibold text-sm transition-colors min-h-[48px] flex items-center"
            >
              Explore Volunteer Guides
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
