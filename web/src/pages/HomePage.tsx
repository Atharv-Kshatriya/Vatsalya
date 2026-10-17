import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import {
  ArrowRight,
  Heart,
  BookOpen,
  Users,
  Building,
  ShieldCheck,
  Check,
  Clock,
  Globe,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'mr' ? 'en' : 'mr';
    i18n.changeLanguage(nextLang);
  };

  const getLanguageLabel = () => {
    return i18n.language === 'mr' ? 'मराठी' : 'English';
  };

  const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';

  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 flex flex-col">
        {/* B1 & B2: Hero Section on Cream to #FFF1DC Gradient */}
        <section
          aria-label="Introduction"
          className="relative overflow-hidden bg-gradient-to-b from-cream to-[#FFF1DC] min-h-[520px] md:min-h-[560px] pt-10 pb-[72px] md:pt-14 md:pb-[72px] w-full"
        >
          {/* Subtle rolling hill vector shapes along hero bottom */}
          <div
            className="absolute bottom-0 left-0 right-0 w-full overflow-hidden pointer-events-none -z-10 leading-none"
            aria-hidden="true"
          >
            <svg
              className="w-full h-16 sm:h-24 md:h-32 text-mint/60"
              viewBox="0 0 1440 120"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M0,64 C280,12 560,96 840,48 C1120,0 1320,68 1440,52 L1440,120 L0,120 Z"
                fill="currentColor"
              />
              <path
                d="M0,84 C320,44 640,104 960,60 C1200,24 1360,76 1440,68 L1440,120 L0,120 Z"
                fill="#DDEBD3"
                opacity="0.5"
              />
            </svg>
          </div>

          {/* Drifting bird marks (disabled under prefers-reduced-motion) */}
          <div
            className="absolute top-12 left-1/3 pointer-events-none -z-10 opacity-30 motion-safe:animate-pulse"
            aria-hidden="true"
          >
            <svg width="48" height="24" viewBox="0 0 48 24" fill="none">
              <path
                d="M4,16 Q10,6 16,16 Q22,6 28,16"
                stroke="var(--color-primary-deep)"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M26,8 Q31,1 36,8 Q41,1 46,8"
                stroke="var(--color-primary-deep)"
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>

          {/* Shared 1280px Container for Hero */}
          <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            {/* Left Column: Eyebrow, Headline, Paragraph, Actions */}
            <div className="lg:col-span-7 flex flex-col items-start gap-6 pb-4">
              {/* Eyebrow: Teal text with 6px saffron dot then 6px blue dot */}
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-surface border border-line text-sm font-semibold uppercase tracking-wider text-primary shadow-xs">
                <span>Connect</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" aria-hidden="true" />
                <span>Support</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#1D6FA5]" aria-hidden="true" />
                <span>Empower</span>
              </div>

              {/* Display Headline */}
              <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[56px] leading-[1.1] text-primary-deep tracking-tight">
                Building Brighter Futures <br />
                <span className="text-accent-text font-bold">for Every Child</span>
              </h1>

              {/* Body Large Paragraph */}
              <p className="text-ink text-lg sm:text-xl leading-relaxed max-w-xl">
                VATSALYA is a digital platform that connects vulnerable and migrant children with
                education, healthcare and essential support through the power of communities,
                volunteers and technology.
              </p>

              {/* Action Buttons: Join as a Volunteer & Learn More */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/apply"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-base shadow-raised hover:scale-[1.02] active:scale-[0.98] transition-all min-h-[48px]"
                >
                  <span>{t('nav.join') || 'Join as a Volunteer'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href="#role-cards"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-full border-2 border-primary bg-transparent text-primary hover:bg-mint font-semibold text-base transition-colors min-h-[48px]"
                >
                  <span>Learn More</span>
                </a>
              </div>

              {/* True statement under hero buttons per A4 */}
              <p className="flex items-center gap-2 text-sm text-ink-muted font-medium pt-1">
                <Check className="w-4 h-4 text-success flex-shrink-0" aria-hidden="true" />
                <span>Teaching plans and logs work offline.</span>
              </p>
            </div>

            {/* Right Column: Hero Children Picture Anchored to Bottom */}
            <div className="lg:col-span-5 relative flex flex-col justify-end items-center w-full max-w-[580px] mx-auto lg:max-w-none">
              {/* Pale sun circle behind children (saffron at ~22% opacity, ~240px) */}
              <div
                className="w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-[#F59E0B]/22 blur-2xl absolute -top-4 right-4 sm:right-8 pointer-events-none -z-10"
                aria-hidden="true"
              />

              {/* Handwritten note in Kalam font, rotated ~ -8 deg, top right */}
              <div
                className="absolute -top-4 right-2 sm:right-6 z-20 hidden min-[480px]:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface/95 border border-primary/20 shadow-xs font-script text-lg sm:text-xl text-primary-deep -rotate-8 select-none motion-safe:transition-opacity"
                aria-hidden="true"
              >
                <span>Safe, Supported, Seen</span>
                <Heart className="w-4 h-4 text-accent fill-accent" />
              </div>

              {/* Hero Children Picture: high fetchPriority, no lazy loading, dual edge fade mask */}
              <picture className="w-full flex justify-center">
                <source
                  type="image/avif"
                  srcSet="/images/hero-children-1200.avif"
                  sizes="(min-width: 1024px) 50vw, 90vw"
                />
                <source
                  type="image/webp"
                  srcSet="/images/hero-children-600.webp 600w, /images/hero-children-1200.webp 1200w"
                  sizes="(min-width: 1024px) 50vw, 90vw"
                />
                <img
                  src="/images/hero-children-1200.webp"
                  width={1200}
                  height={649}
                  alt=""
                  role="presentation"
                  fetchPriority="high"
                  className="w-full h-auto object-contain pointer-events-none drop-shadow-xs"
                  style={{
                    maskImage:
                      'linear-gradient(to right, black 82%, transparent 100%), linear-gradient(to bottom, black 88%, transparent 100%)',
                    WebkitMaskImage:
                      'linear-gradient(to right, black 82%, transparent 100%), linear-gradient(to bottom, black 88%, transparent 100%)',
                    maskComposite: 'intersect',
                    WebkitMaskComposite: 'destination-in',
                  }}
                />
              </picture>
            </div>
          </div>
        </section>

        {/* A1 & A2: Role Cards Overlapping Hero Container */}
        <section
          id="role-cards"
          aria-label="Role Pathways"
          className="relative -mt-8 md:-mt-14 z-20 w-full px-4 sm:px-6"
        >
          {/* White rounded container: radius 28px, 1px border, shadow-card, 24px padding */}
          <div className="w-full max-w-[1280px] mx-auto bg-surface rounded-[28px] border border-line shadow-card p-6">
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 list-none p-0 m-0">
              {/* Card 1: For Volunteers */}
              <li className="h-full">
                <Link
                  to="/for-volunteers"
                  aria-label="Learn more: For Volunteers"
                  className="h-full flex flex-col justify-between items-center text-center p-6 rounded-[20px] border border-line bg-surface hover:-translate-y-1 hover:shadow-raised transition-all duration-150 motion-reduce:hover:translate-y-0 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden group"
                >
                  <div className="flex flex-col items-center w-full">
                    <div
                      className="w-[72px] h-[72px] rounded-full flex items-center justify-center mb-4 transition-transform duration-150 group-hover:scale-105"
                      style={{
                        backgroundColor: 'var(--role-volunteer-bg)',
                        color: 'var(--role-volunteer-fg)',
                      }}
                      aria-hidden="true"
                    >
                      <BookOpen className="w-8 h-8 stroke-2" />
                    </div>

                    <h3
                      className="font-display font-semibold text-xl mb-2"
                      style={{ color: 'var(--role-volunteer-fg)' }}
                    >
                      For Volunteers
                    </h3>

                    <p className="text-ink-muted text-sm leading-relaxed mb-4 line-clamp-2">
                      Daily teaching plans, offline guides and quick progress logs.
                    </p>
                  </div>

                  <span
                    className="inline-flex items-center gap-1.5 text-sm font-semibold mt-auto group-hover:underline"
                    style={{ color: 'var(--role-volunteer-fg)' }}
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>

              {/* Card 2: For Coordinators */}
              <li className="h-full">
                <Link
                  to="/login"
                  aria-label="Learn more: For Coordinators"
                  className="h-full flex flex-col justify-between items-center text-center p-6 rounded-[20px] border border-line bg-surface hover:-translate-y-1 hover:shadow-raised transition-all duration-150 motion-reduce:hover:translate-y-0 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden group"
                >
                  <div className="flex flex-col items-center w-full">
                    <div
                      className="w-[72px] h-[72px] rounded-full flex items-center justify-center mb-4 transition-transform duration-150 group-hover:scale-105"
                      style={{
                        backgroundColor: 'var(--role-coordinator-bg)',
                        color: 'var(--role-coordinator-fg)',
                      }}
                      aria-hidden="true"
                    >
                      <Users className="w-8 h-8 stroke-2" />
                    </div>

                    <h3
                      className="font-display font-semibold text-xl mb-2"
                      style={{ color: 'var(--role-coordinator-fg)' }}
                    >
                      For Coordinators
                    </h3>

                    <p className="text-ink-muted text-sm leading-relaxed mb-4 line-clamp-2">
                      Manage village groups, attendance and safeguarding.
                    </p>
                  </div>

                  <span
                    className="inline-flex items-center gap-1.5 text-sm font-semibold mt-auto group-hover:underline"
                    style={{ color: 'var(--role-coordinator-fg)' }}
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>

              {/* Card 3: For NGOs & Partners (Planned) */}
              <li className="h-full">
                <Link
                  to="/partners"
                  aria-label="Learn more: For NGOs and Partners (Planned)"
                  className="h-full flex flex-col justify-between items-center text-center p-6 rounded-[20px] border border-line bg-surface hover:-translate-y-1 hover:shadow-raised transition-all duration-150 motion-reduce:hover:translate-y-0 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden group relative"
                >
                  <div className="flex flex-col items-center w-full">
                    {/* Planned Badge */}
                    <div className="mb-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-peach text-accent-text text-sm font-semibold">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Planned</span>
                      </span>
                    </div>

                    <div
                      className="w-[72px] h-[72px] rounded-full flex items-center justify-center mb-4 transition-transform duration-150 group-hover:scale-105"
                      style={{
                        backgroundColor: 'var(--role-partner-bg)',
                        color: 'var(--role-partner-fg)',
                      }}
                      aria-hidden="true"
                    >
                      <Building className="w-8 h-8 stroke-2" />
                    </div>

                    <h3
                      className="font-display font-semibold text-xl mb-2"
                      style={{ color: 'var(--role-partner-fg)' }}
                    >
                      For NGOs & Partners
                    </h3>

                    <p className="text-ink-muted text-sm leading-relaxed mb-4 line-clamp-2">
                      Coordinate referrals and services for migrant families.
                    </p>
                  </div>

                  <span
                    className="inline-flex items-center gap-1.5 text-sm font-semibold mt-auto group-hover:underline"
                    style={{ color: 'var(--role-partner-fg)' }}
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>

              {/* Card 4: For District & Taluka Admins (Planned) */}
              <li className="h-full">
                <Link
                  to="/district"
                  aria-label="Learn more: For District and Taluka Admins (Planned)"
                  className="h-full flex flex-col justify-between items-center text-center p-6 rounded-[20px] border border-line bg-surface hover:-translate-y-1 hover:shadow-raised transition-all duration-150 motion-reduce:hover:translate-y-0 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden group relative"
                >
                  <div className="flex flex-col items-center w-full">
                    {/* Planned Badge */}
                    <div className="mb-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-peach text-accent-text text-sm font-semibold">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Planned</span>
                      </span>
                    </div>

                    <div
                      className="w-[72px] h-[72px] rounded-full flex items-center justify-center mb-4 transition-transform duration-150 group-hover:scale-105"
                      style={{
                        backgroundColor: 'var(--role-district-bg)',
                        color: 'var(--role-district-fg)',
                      }}
                      aria-hidden="true"
                    >
                      <ShieldCheck className="w-8 h-8 stroke-2" />
                    </div>

                    <h3
                      className="font-display font-semibold text-xl mb-2"
                      style={{ color: 'var(--role-district-fg)' }}
                    >
                      For District & Taluka Admins
                    </h3>

                    <p className="text-ink-muted text-sm leading-relaxed mb-4 line-clamp-2">
                      See coverage and learning progress across your area.
                    </p>
                  </div>

                  <span
                    className="inline-flex items-center gap-1.5 text-sm font-semibold mt-auto group-hover:underline"
                    style={{ color: 'var(--role-district-fg)' }}
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </section>

        {/* A3: Closing Band Directly Under Role Cards */}
        <section
          aria-label="Closing message"
          className="relative overflow-hidden mt-8 md:mt-12 h-[clamp(260px,22vw,340px)] min-h-[260px] flex items-center justify-center px-4 w-full"
        >
          {/* Background image with cream gradient overlay at top 35% */}
          <div
            className="absolute inset-0 w-full h-full -z-10 pointer-events-none overflow-hidden"
            aria-hidden="true"
          >
            <picture className="w-full h-full">
              <source media="(max-width: 640px)" srcSet="/images/footer-village-mobile.webp" />
              <source srcSet="/images/footer-village-1200.webp 1200w, /images/footer-village-2400.webp 2400w" />
              <img
                src="/images/footer-village-2400.webp"
                alt=""
                role="presentation"
                loading="lazy"
                className="w-full h-full object-cover object-bottom"
              />
            </picture>
            <div className="absolute inset-0 bg-gradient-to-b from-cream via-cream/40 to-transparent" />
          </div>

          {/* Centred Sky Area Real Text with 70% white panel for high contrast */}
          <div className="relative z-10 text-center max-w-xl mx-auto px-6 py-4 rounded-2xl bg-white/70 backdrop-blur-xs border border-white/60 shadow-xs space-y-2">
            {/* Script line */}
            <p className="font-script text-2xl sm:text-3xl md:text-4xl text-primary-deep leading-tight">
              Together for a more inclusive tomorrow
            </p>

            {/* Heart Divider: 56px thin lines either side of a 20px OUTLINE heart */}
            <div className="flex items-center justify-center gap-3 my-1" aria-hidden="true">
              <span className="w-14 h-px bg-primary-deep/60" />
              <Heart className="w-5 h-5 text-primary-deep stroke-2 fill-none" />
              <span className="w-14 h-px bg-primary-deep/60" />
            </div>

            {/* Tagline */}
            <p className="font-sans text-sm sm:text-base font-medium text-primary-deep tracking-wide">
              VATSALYA | Education • Health • Safety • Opportunity
            </p>
          </div>
        </section>
      </main>

      {/* A3: Plain Cream Bar Footer (Not Over the Art) */}
      <footer className="bg-cream border-t border-line py-6 px-4 sm:px-6 text-sm text-ink-muted">
        <div className="w-full max-w-[1280px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          {/* Footer Navigation Links */}
          <nav aria-label="Footer Navigation" className="flex flex-wrap items-center justify-center gap-6 font-medium text-sm text-ink">
            <Link to="/safety" className="hover:text-primary transition-colors">
              Safety & Safeguarding
            </Link>
            <Link to="/privacy" className="hover:text-primary transition-colors">
              Privacy Policy
            </Link>
            <Link to="/partners" className="hover:text-primary transition-colors">
              Partners & NGOs
            </Link>
            <Link to="/for-volunteers" className="hover:text-primary transition-colors">
              Volunteers
            </Link>
          </nav>

          {/* Language Switcher, Demo Caption & Copyright */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            <button
              onClick={toggleLanguage}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line bg-surface hover:bg-cream text-ink font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary min-h-[38px]"
              aria-label="Switch Language"
            >
              <Globe className="w-4 h-4 text-primary" aria-hidden="true" />
              <span>{getLanguageLabel()}</span>
            </button>

            {isDemoMode && (
              <span className="text-sm text-ink-muted">
                Illustrative images • Synthetic demo data
              </span>
            )}

            <span className="text-sm text-ink-muted">
              © {new Date().getFullYear()} VATSALYA Platform.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
