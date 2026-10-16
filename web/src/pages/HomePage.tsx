import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { ArrowRight, Heart, BookOpen, Users, Building, ShieldCheck } from 'lucide-react';

export const HomePage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-cream via-peach/40 to-cream pt-12 pb-24 md:pt-16 md:pb-32 px-4">
        {/* Soft background hills and decorative blobs */}
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 rounded-full bg-peach/60 blur-3xl -z-10 pointer-events-none" />
        <div className="absolute top-1/2 left-0 -ml-24 w-80 h-80 rounded-full bg-mint/50 blur-3xl -z-10 pointer-events-none" />

        <div className="container mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 flex flex-col items-start gap-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-line text-xs font-semibold uppercase tracking-wider text-primary">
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

            <div className="flex items-center gap-6 pt-4 text-xs font-semibold text-ink-muted">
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

          {/* Hero Right Decorative Graphic */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-md aspect-square bg-gradient-to-tr from-mint via-surface to-peach rounded-[32px] p-6 shadow-card border border-line flex flex-col justify-between overflow-hidden">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-sm">
                  <Heart className="w-6 h-6 fill-accent text-accent" />
                </div>
                <span className="font-script text-2xl text-accent-text -rotate-6 select-none">
                  Safe, Supported, Seen
                </span>
              </div>

              {/* Central Stylized Vector Artwork */}
              <div className="my-auto flex flex-col items-center text-center py-6">
                <div className="w-36 h-36 rounded-full bg-surface/80 border-2 border-primary/20 flex items-center justify-center shadow-inner relative mb-4">
                  <svg viewBox="0 0 100 100" className="w-24 h-24" fill="none">
                    <circle cx="50" cy="50" r="42" fill="#E7F5EF" />
                    {/* Stylized open book and sun */}
                    <path d="M50 24V40" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
                    <path d="M38 27L44 38" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
                    <path d="M62 27L56 38" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
                    <path
                      d="M25 65C35 60 45 62 50 68C55 62 65 60 75 65V46C65 42 55 44 50 49C45 44 35 42 25 46V65Z"
                      fill="#006B62"
                    />
                  </svg>
                </div>
                <h2 className="font-display font-semibold text-lg text-primary-deep">
                  Foundational Learning Loop
                </h2>
                <p className="text-xs text-ink-muted mt-1 max-w-[260px]">
                  Consent-first records, daily offline lesson plans, and portable learning passports.
                </p>
              </div>

              <div className="bg-surface/90 rounded-2xl p-3 border border-line/60 flex items-center justify-between text-xs">
                <span className="font-medium text-ink">Illustrative model</span>
                <span className="text-primary font-bold">Maharashtra Pilot</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Cards Section Overlapping Hero */}
      <section id="learn-more" className="relative -mt-12 z-20 px-4 container mx-auto max-w-6xl pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: For Volunteers */}
          <Link
            to="/apply"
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
              <span>Join as Volunteer</span>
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

          {/* Card 3: For NGOs and Partners (Planned) */}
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
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EEEAFB] text-[#5B4BB7] font-semibold">Planned</span>
              </div>
              <p className="text-ink-muted text-sm leading-relaxed mb-4">
                Partner network referrals and cross-taluka migration record coordination.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#5B4BB7] group-hover:underline">
              <span>Learn More</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>

          {/* Card 4: For District and Taluka Admins (Planned) */}
          <Link
            to="/partners"
            className="group bg-surface rounded-card p-6 border border-line shadow-card hover:shadow-raised hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-full bg-peach text-[#9A5500] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display font-semibold text-xl text-[#9A5500]">For Admins</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-peach text-[#9A5500] font-semibold">Planned</span>
              </div>
              <p className="text-ink-muted text-sm leading-relaxed mb-4">
                Aggregated cohort analytics, safeguarding audit compliance and coverage reports.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#9A5500] group-hover:underline">
              <span>Learn More</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* Closing Band */}
      <section className="bg-surface border-t border-line py-16 px-4 text-center mt-auto">
        <div className="container mx-auto max-w-2xl flex flex-col items-center gap-4">
          <p className="font-script text-2xl sm:text-3xl text-accent-text">
            Together for a more inclusive tomorrow
          </p>
          <div className="w-12 h-0.5 bg-line rounded-full flex items-center justify-center">
            <Heart className="w-4 h-4 text-accent fill-accent bg-surface px-0.5" />
          </div>
          <p className="text-sm sm:text-base font-medium text-ink">
            VATSALYA | Education • Health • Safety • Opportunity
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-cream border-t border-line py-8 px-4 text-xs text-ink-muted">
        <div className="container mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            © {new Date().getFullYear()} VATSALYA Platform. Built for community-led child welfare.
          </div>
          <div className="flex items-center gap-6 font-medium">
            <Link to="/safety" className="hover:text-primary transition-colors">
              Safety & Safeguarding
            </Link>
            <Link to="/privacy" className="hover:text-primary transition-colors">
              Privacy Policy
            </Link>
            <Link to="/login" className="hover:text-primary transition-colors">
              Staff Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
