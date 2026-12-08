import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { HERO_LQIP } from '../assets/hero-lqip';
import {
  BookOpen,
  Users,
  Building2,
  Landmark,
  Settings,
  Globe,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'mr' ? 'en' : 'mr';
    i18n.changeLanguage(nextLang);
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 flex flex-col">
        {/* STEP 2: Exact Hero Markup */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="container hero__copy">
            <p className="eyebrow">
              <span className="text-[var(--color-primary-deep)]">{t('hero.connect', 'Connect')}</span>{' '}
              <i className="dot dot--saffron" aria-hidden="true" />{' '}
              <span className="text-[var(--color-primary)]">{t('hero.support', 'Support')}</span>{' '}
              <i className="dot dot--blue" aria-hidden="true" />{' '}
              <span className="text-[#1D6FA5]">{t('hero.empower', 'Empower')}</span>
            </p>

            <h1 id="hero-title" className="font-display font-bold">
              {t('hero.titleLine1', 'Building Brighter Futures')}
              <br />
              <span className="hero__accent">{t('hero.titleLine2', 'for Every Child')}</span>
            </h1>

            <p className="lead text-base sm:text-lg text-[var(--color-text)] leading-relaxed max-w-xl my-4">
              {t('hero.lead', 'VATSALYA is a digital platform that connects vulnerable and migrant children with education, healthcare and essential support — through the power of communities, volunteers and technology.')}
            </p>

            <div className="hero__actions">
              <Link
                to="/apply"
                aria-label="Get started: apply as a volunteer"
                className="w-[164px] h-[46px] rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-sm shadow-md flex items-center justify-center gap-1.5 transition-all focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] group hover:shadow-lg hover:-translate-y-0.5"
              >
                <span>{t('hero.getStarted', 'Get Started')}</span>
                <span aria-hidden="true" className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>

              <a
                href="#roles"
                className="w-[148px] h-[46px] rounded-full border-2 border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--tint-mint)] font-semibold text-sm flex items-center justify-center transition-all focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] hover:-translate-y-0.5"
              >
                {t('hero.learnMore', 'Learn More')}
              </a>
            </div>
          </div>

          <figure
            className="hero__art"
            aria-hidden="true"
            style={{
              backgroundImage: `url(${HERO_LQIP})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          >
            <picture>
              <source
                media="(max-width: 767px)"
                type="image/avif"
                srcSet="/images/hero/hero-mobile-480.avif 480w, /images/hero/hero-mobile-800.avif 800w, /images/hero/hero-mobile-1200.avif 1200w"
                sizes="100vw"
              />
              <source
                media="(max-width: 767px)"
                type="image/webp"
                srcSet="/images/hero/hero-mobile-480.webp 480w, /images/hero/hero-mobile-800.webp 800w, /images/hero/hero-mobile-1200.webp 1200w"
                sizes="100vw"
              />
              <source
                type="image/avif"
                srcSet="/images/hero/hero-wide-960.avif 960w, /images/hero/hero-wide-1440.avif 1440w, /images/hero/hero-wide-1920.avif 1920w, /images/hero/hero-wide-2560.avif 2560w"
                sizes="(min-width:1100px) min(72vw,1500px), 100vw"
              />
              <source
                type="image/webp"
                srcSet="/images/hero/hero-wide-960.webp 960w, /images/hero/hero-wide-1440.webp 1440w, /images/hero/hero-wide-1920.webp 1920w, /images/hero/hero-wide-2560.webp 2560w"
                sizes="(min-width:1100px) min(72vw,1500px), 100vw"
              />
              <img
                src="/images/hero/hero-wide-1440.jpg"
                width="1746"
                height="792"
                alt=""
                {...({ fetchpriority: 'high' } as any)}
                decoding="async"
              />
            </picture>

            <span className="hero__note">
              <span>{t('hero.safeSupportedSeen', 'Safe, Supported, Seen')}</span>
              <svg
                className="w-4 h-4 text-[var(--color-primary-deep)] fill-none stroke-current inline-block ml-1 pulse-heart"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
            </span>
          </figure>
        </section>

        {/* STEP 4: Exact Five Role Cards Container */}
        <div id="roles" className="container relative z-10 -mt-[32px] lg:-mt-[42px] mb-8">
          <div className="bg-[var(--color-surface)] rounded-[26px] border border-[var(--color-border)] shadow-[var(--shadow-card)] p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 min-[1100px]:grid-cols-5 gap-3.5 sm:gap-4">
              {/* Card 1: For Volunteers */}
              <Link
                to="/for-volunteers"
                aria-label="Learn more: For Volunteers"
                className="group p-5 rounded-[20px] bg-[var(--color-bg)]/40 hover:bg-[var(--tint-mint)]/50 border border-[var(--color-border)]/60 role-card-hover flex flex-col items-center text-center focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <div className="w-[76px] h-[76px] rounded-full bg-[var(--role-volunteer-bg)] text-[var(--role-volunteer-fg)] flex items-center justify-center mb-3.5 group-hover:scale-110 group-hover:rotate-2 transition-transform duration-200">
                  <BookOpen className="w-8 h-8" aria-hidden="true" />
                </div>
                <h2 className="font-display font-semibold text-[18px] text-[var(--role-volunteer-fg)] mb-2">
                  {t('roles.volunteersTitle', 'For Volunteers')}
                </h2>
                <p className="text-sm text-[var(--color-text-muted)] leading-snug line-clamp-2 mb-4 flex-1">
                  {t('roles.volunteersDesc', 'Teach, record progress, protect children.')}
                </p>
                <span className="text-sm font-semibold text-[var(--role-volunteer-fg)] group-hover:underline inline-flex items-center gap-1">
                  {t('roles.learnMore', 'Learn More')} <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </Link>

              {/* Card 2: For Coordinators */}
              <Link
                to="/coord"
                aria-label="Learn more: For Coordinators"
                className="group p-5 rounded-[20px] bg-[var(--color-bg)]/40 hover:bg-[var(--tint-sky)]/50 border border-[var(--color-border)]/60 role-card-hover flex flex-col items-center text-center focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <div className="w-[76px] h-[76px] rounded-full bg-[var(--role-coordinator-bg)] text-[var(--role-coordinator-fg)] flex items-center justify-center mb-3.5 group-hover:scale-110 group-hover:rotate-2 transition-transform duration-200">
                  <Users className="w-8 h-8" aria-hidden="true" />
                </div>
                <h2 className="font-display font-semibold text-[18px] text-[var(--role-coordinator-fg)] mb-2">
                  {t('roles.coordinatorsTitle', 'For Coordinators')}
                </h2>
                <p className="text-sm text-[var(--color-text-muted)] leading-snug line-clamp-2 mb-4 flex-1">
                  {t('roles.coordinatorsDesc', 'Approve volunteers, manage groups and verify progress.')}
                </p>
                <span className="text-sm font-semibold text-[var(--role-coordinator-fg)] group-hover:underline inline-flex items-center gap-1">
                  {t('roles.learnMore', 'Learn More')} <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </Link>

              {/* Card 3: For NGOs & Partners */}
              <Link
                to="/partners"
                aria-label="Learn more: For NGOs & Partners"
                className="group p-5 rounded-[20px] bg-[var(--color-bg)]/40 hover:bg-[var(--role-partner-bg)]/50 border border-[var(--color-border)]/60 role-card-hover flex flex-col items-center text-center focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <div className="w-[76px] h-[76px] rounded-full bg-[var(--role-partner-bg)] text-[var(--role-partner-fg)] flex items-center justify-center mb-3.5 group-hover:scale-110 group-hover:rotate-2 transition-transform duration-200">
                  <Building2 className="w-8 h-8" aria-hidden="true" />
                </div>
                <div className="flex items-center gap-1.5 mb-2">
                  <h2 className="font-display font-semibold text-[18px] text-[var(--role-partner-fg)]">
                    {t('roles.partnersTitle', 'For NGOs & Partners')}
                  </h2>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--tint-peach)] text-[var(--color-accent-text)] mb-2">
                  {t('roles.planned', 'Planned')}
                </span>
                <p className="text-sm text-[var(--color-text-muted)] leading-snug line-clamp-2 mb-4 flex-1">
                  {t('roles.partnersDesc', 'Refer children, track learning passports, coordinate support.')}
                </p>
                <span className="text-sm font-semibold text-[var(--role-partner-fg)] group-hover:underline inline-flex items-center gap-1">
                  {t('roles.learnMore', 'Learn More')} <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </Link>

              {/* Card 4: For District & Taluka Admins */}
              <Link
                to="/district"
                aria-label="Learn more: For District & Taluka Admins"
                className="group p-5 rounded-[20px] bg-[var(--color-bg)]/40 hover:bg-[var(--role-district-bg)]/50 border border-[var(--color-border)]/60 role-card-hover flex flex-col items-center text-center focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <div className="w-[76px] h-[76px] rounded-full bg-[var(--role-district-bg)] text-[var(--role-district-fg)] flex items-center justify-center mb-3.5 group-hover:scale-110 group-hover:rotate-2 transition-transform duration-200">
                  <Landmark className="w-8 h-8" aria-hidden="true" />
                </div>
                <div className="flex items-center gap-1.5 mb-2">
                  <h2 className="font-display font-semibold text-[18px] text-[var(--role-district-fg)]">
                    {t('roles.districtTitle', 'For District & Taluka Admins')}
                  </h2>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--tint-peach)] text-[var(--color-accent-text)] mb-2">
                  {t('roles.planned', 'Planned')}
                </span>
                <p className="text-sm text-[var(--color-text-muted)] leading-snug line-clamp-2 mb-4 flex-1">
                  {t('roles.districtDesc', 'Monitor progress, manage resources, drive change.')}
                </p>
                <span className="text-sm font-semibold text-[var(--role-district-fg)] group-hover:underline inline-flex items-center gap-1">
                  {t('roles.learnMore', 'Learn More')} <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </Link>

              {/* Card 5: For System Admins */}
              <Link
                to="/login"
                aria-label="Learn more: For System Admins"
                className="group p-5 rounded-[20px] bg-[var(--color-bg)]/40 hover:bg-[var(--role-system-bg)]/70 border border-[var(--color-border)]/60 role-card-hover flex flex-col items-center text-center focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <div className="w-[76px] h-[76px] rounded-full bg-[var(--role-system-bg)] text-[var(--role-system-fg)] flex items-center justify-center mb-3.5 group-hover:scale-110 group-hover:rotate-2 transition-transform duration-200">
                  <Settings className="w-8 h-8" aria-hidden="true" />
                </div>
                <h2 className="font-display font-semibold text-[18px] text-[var(--role-system-fg)] mb-2">
                  {t('roles.systemTitle', 'For System Admins')}
                </h2>
                <p className="text-sm text-[var(--color-text-muted)] leading-snug line-clamp-2 mb-4 flex-1">
                  {t('roles.systemDesc', 'Maintain platform, manage users and settings.')}
                </p>
                <span className="text-sm font-semibold text-[var(--role-system-fg)] group-hover:underline inline-flex items-center gap-1">
                  {t('roles.learnMore', 'Learn More')} <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* STEP 4: Closing Band with footer artwork */}
        <section
          aria-label="Closing message"
          className="relative w-full mt-6 overflow-hidden flex flex-col items-center justify-center text-center px-4"
          style={{
            minHeight: 'clamp(180px, 12.6vw, 220px)',
            backgroundImage: `linear-gradient(to bottom, var(--color-bg) 0%, rgba(255, 249, 239, 0.4) 30%, transparent 100%), url('/images/footer/footer-village-2400.webp')`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center 20%',
            backgroundSize: 'cover',
          }}
        >
          <div className="py-5 px-4 flex flex-col items-center justify-center max-w-2xl mx-auto z-10">
            {/* Script Heading in Kalam font */}
            <h2 className="font-script text-2xl sm:text-3xl lg:text-4xl text-[var(--color-primary-deep)] leading-tight mb-3">
              {t('closing.titleLine1', 'Together for')}
              <br />
              {t('closing.titleLine2', 'a more inclusive tomorrow')}
            </h2>

            {/* Divider: two 56px 1px lines either side of a 20px OUTLINE heart */}
            <div className="flex items-center gap-3 my-2" aria-hidden="true">
              <span className="w-14 h-[1px] bg-[var(--color-primary)]/40" />
              <svg
                className="w-5 h-5 text-[var(--color-primary)] fill-none stroke-current pulse-heart"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
              <span className="w-14 h-[1px] bg-[var(--color-primary)]/40" />
            </div>

            {/* VATSALYA Pillars on gentle frosted backdrop for contrast */}
            <div className="mt-1 px-4 py-1.5 rounded-full bg-white/70 backdrop-blur-sm border border-line/30 shadow-xs">
              <p className="font-display font-medium text-sm text-[var(--color-primary-deep)] tracking-wide">
                {t('closing.pillars', 'VATSALYA | Education • Health • Safety • Opportunity')}
              </p>
            </div>
          </div>
        </section>

        {/* Bottom Plain Cream Bar */}
        <footer className="w-full bg-[var(--color-bg)] border-t border-[var(--color-border)] py-6 px-4 sm:px-6">
          <div className="max-w-[var(--container)] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[var(--color-text-muted)]">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 sm:gap-6">
              <Link to="/privacy" className="hover:text-[var(--color-primary)] transition-colors">
                {t('footer.privacy', 'Privacy')}
              </Link>
              <Link to="/safety" className="hover:text-[var(--color-primary)] transition-colors">
                {t('footer.safety', 'Safety')}
              </Link>
              <Link to="/resources" className="hover:text-[var(--color-primary)] transition-colors">
                {t('footer.helpResources', 'Help & Resources')}
              </Link>
              <button
                onClick={toggleLanguage}
                type="button"
                className="hover:text-[var(--color-primary)] transition-colors inline-flex items-center gap-1 font-semibold"
              >
                <Globe className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                <span>{i18n.language === 'mr' ? 'English' : 'मराठी'}</span>
              </button>
            </div>

            <div className="text-center sm:text-right">
              <p>{t('footer.copyright', '© {{year}} VATSALYA Platform. Community-Led Child Welfare.', { year: new Date().getFullYear() })}</p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};
