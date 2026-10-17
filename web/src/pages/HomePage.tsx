import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { ArrowRight, Heart, BookOpen, Users, Building, ShieldCheck, Globe } from 'lucide-react';

export const HomePage: React.FC = () => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const cycle: Record<string, string> = { en: 'mr', mr: 'hi', hi: 'en' };
    const nextLang = cycle[i18n.language] || 'en';
    i18n.changeLanguage(nextLang);
  };

  const getLanguageName = () => {
    if (i18n.language === 'mr') return 'मराठी (MR)';
    if (i18n.language === 'hi') return 'हिंदी (HI)';
    return 'English (EN)';
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-cream via-peach/30 to-cream pt-10 pb-20 md:pt-14 md:pb-28 px-4">
        {/* Soft background ambient gradient shapes */}
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 rounded-full bg-peach/50 blur-3xl -z-10 pointer-events-none" />
        <div className="absolute top-1/2 left-0 -ml-24 w-80 h-80 rounded-full bg-mint/40 blur-3xl -z-10 pointer-events-none" />

        <div className="container mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 flex flex-col items-start gap-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-line text-xs font-semibold uppercase tracking-wider text-primary shadow-xs">
              <span className="w-2 h-2 rounded-full bg-accent" />
              <span>Connect • Support • Empower</span>
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[56px] leading-[1.1] text-primary-deep tracking-tight">
              Building Brighter Futures <br />
              <span className="text-accent-text font-bold">for Every Child</span>
            </h1>

            <p className="text-lg sm:text-xl text-ink leading-relaxed max-w-xl">
              VATSALYA is a digital platform that connects vulnerable and migrant children with
              education, healthcare and essential support through the power of communities,
              volunteers and technology.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/apply"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-base shadow-raised hover:scale-[1.02] active:scale-[0.98] transition-all min-h-[48px]"
              >
                <span>{t('nav.join')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#learn-more"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border-2 border-line bg-surface/80 hover:bg-surface text-ink font-semibold text-base hover:border-primary transition-all min-h-[48px]"
              >
                <span>Learn More</span>
              </a>
            </div>

            <div className="flex items-center gap-6 pt-2 text-xs font-semibold text-ink-muted">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-success" />
                Verified Community Safety
              </span>
              <span className="flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-accent" />
                100% Offline-First Learning
              </span>
            </div>
          </div>

          {/* Hero Right: Children on Charpai with Sun Circle & Real Text Kalam Note */}
          <div className="lg:col-span-5 relative flex flex-col justify-end items-center max-w-[90%] mx-auto lg:max-w-none pt-4 lg:pt-0">
            {/* Pale sun circle behind children (CSS radial shape, saffron at ~25% opacity) */}
            <div
              className="absolute w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-[#F59E0B]/25 blur-2xl -z-10 pointer-events-none top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              aria-hidden="true"
            />

            {/* Handwritten note as real text in Kalam font, rotated ~ -8 deg, top right */}
            <div className="absolute -top-3 right-2 sm:right-6 z-20 hidden min-[480px]:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface/95 border border-primary/20 shadow-sm font-script text-lg sm:text-xl text-primary-deep -rotate-8 select-none motion-safe:transition-opacity">
              <span>Safe, Supported, Seen</span>
              <Heart className="w-4 h-4 text-accent fill-accent" />
            </div>

            {/* Hero Children Picture: no lazy loading, fetchPriority high, bottom mask fade */}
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
                className="w-full max-w-[560px] h-auto object-contain [mask-image:linear-gradient(to_bottom,black_88%,transparent_100%)] pointer-events-none drop-shadow-sm"
              />
            </picture>
          </div>
        </div>
      </section>

      {/* Role Cards Section Overlapping Hero */}
      <section id="learn-more" className="relative -mt-8 z-20 px-4 container mx-auto max-w-6xl pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: For Volunteers */}
          <Link
            to="/for-volunteers"
            className="group bg-surface rounded-card p-6 border border-line shadow-card hover:shadow-raised hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-full bg-mint text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-display font-semibold text-xl text-primary mb-2">For Volunteers</h3>
              <p className="text-ink-muted text-sm leading-relaxed mb-4">
                Step-by-step daily plans, offline teaching guides, and 30-second progress logging.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:underline">
              <span>View Volunteer Guide</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>

          {/* Card 2: For Coordinators */}
          <Link
            to="/login"
            className="group bg-surface rounded-card p-6 border border-line shadow-card hover:shadow-raised hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-full bg-sky text-info flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-display font-semibold text-xl text-info mb-2">For Coordinators</h3>
              <p className="text-ink-muted text-sm leading-relaxed mb-4">
                Village group management, attendance oversight, and safeguarding case tracking.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-info group-hover:underline">
              <span>Coordinator Portal</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>

          {/* Card 3: For Partners */}
          <Link
            to="/partners"
            className="group bg-surface rounded-card p-6 border border-line shadow-card hover:shadow-raised hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-full bg-[#EEEAFB] text-[#5B4BB7] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Building className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display font-semibold text-xl text-[#5B4BB7]">For Partners</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EEEAFB] text-[#5B4BB7] font-semibold">Active Hub</span>
              </div>
              <p className="text-ink-muted text-sm leading-relaxed mb-4">
                Partner network referrals, intake forms, and cross-taluka migration record coordination.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#5B4BB7] group-hover:underline">
              <span>Referral Portal</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>

          {/* Card 4: How It Works */}
          <Link
            to="/how-it-works"
            className="group bg-surface rounded-card p-6 border border-line shadow-card hover:shadow-raised hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-full bg-peach text-[#9A5500] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display font-semibold text-xl text-[#9A5500]">How It Works</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-peach text-[#9A5500] font-semibold">Core Loop</span>
              </div>
              <p className="text-ink-muted text-sm leading-relaxed mb-4">
                Consent-first enrolment, foundational literacy & numeracy, and portable learning passports.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#9A5500] group-hover:underline">
              <span>Explore Loop</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* Closing Band with footer-village background */}
      <section className="relative overflow-hidden pt-16 pb-20 px-4 mt-auto">
        {/* Full-width footer village background with cream-to-transparent gradient blend */}
        <div className="absolute inset-0 w-full h-full -z-10 pointer-events-none overflow-hidden" aria-hidden="true">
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
          <div className="absolute inset-0 bg-gradient-to-b from-cream via-cream/70 to-transparent" />
        </div>

        {/* Center Sky Area Content with White 75% High Contrast Panel */}
        <div className="container mx-auto max-w-2xl text-center space-y-6">
          <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-line/70 shadow-sm space-y-4">
            {/* Full Lockup Logo with ample clear space */}
            <div className="flex justify-center mb-2">
              <img
                src="/images/logo-lockup-512.png"
                alt="VATSALYA"
                width={180}
                height={260}
                className="w-[160px] sm:w-[180px] h-auto object-contain"
              />
            </div>

            <p className="font-script text-2xl sm:text-3xl text-primary-deep leading-relaxed">
              Together for a more inclusive tomorrow
            </p>

            <div className="w-16 h-0.5 bg-primary/20 rounded-full mx-auto flex items-center justify-center">
              <Heart className="w-4 h-4 text-accent fill-accent bg-white px-0.5" />
            </div>

            <p className="font-sans text-sm sm:text-base font-semibold text-primary-deep tracking-wide">
              VATSALYA | Education • Health • Safety • Opportunity
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-6 text-xs text-ink font-medium">
              <Link to="/safety" className="hover:text-primary underline">
                Safety & Safeguarding
              </Link>
              <Link to="/privacy" className="hover:text-primary underline">
                Privacy Policy
              </Link>
              <Link to="/partners" className="hover:text-primary underline">
                Partners & NGOs
              </Link>
              <Link to="/for-volunteers" className="hover:text-primary underline">
                Volunteers
              </Link>
            </div>

            {/* Language Switcher and Illustrative Note */}
            <div className="pt-3 border-t border-line/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <button
                onClick={toggleLanguage}
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line bg-surface text-ink hover:text-primary font-semibold transition-colors"
                aria-label="Switch Language"
              >
                <Globe className="w-3.5 h-3.5 text-primary" />
                <span>{getLanguageName()}</span>
              </button>

              <span className="text-[12px] text-ink-muted">
                Illustrative images • Synthetic demo data
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Bottom Bar */}
      <footer className="bg-cream border-t border-line py-4 px-4 text-center text-xs text-ink-muted">
        <p>© {new Date().getFullYear()} VATSALYA Platform. Built for community-led child welfare in Maharashtra.</p>
      </footer>
    </div>
  );
};
