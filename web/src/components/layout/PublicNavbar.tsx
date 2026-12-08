import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../features/auth/AuthContext';
import { PhoneCall, Globe, Menu, X, ArrowRight } from 'lucide-react';

export const PublicNavbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { user, profile } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'mr' ? 'en' : 'mr';
    i18n.changeLanguage(nextLang);
  };

  const navLinks = [
    { name: t('nav.home', 'Home'), path: '/' },
    { name: t('nav.about', 'About'), path: '/about' },
    { name: t('nav.features', 'Features'), path: '/features' },
    { name: t('nav.volunteers', 'For Volunteers'), path: '/for-volunteers' },
    { name: t('nav.partners', 'For Partners'), path: '/partners' },
    { name: t('nav.resources', 'Resources'), path: '/resources' },
    { name: t('nav.admin', 'Admin'), path: '/admin' },
  ];

  return (
    <div className="w-full">
      {/* Safety strip: slim 36px strip above header, scrolls away */}
      <aside
        aria-label="Child safety emergency hotline"
        className="w-full bg-[var(--tint-peach)] border-b border-[var(--color-border)] text-[var(--color-primary-deep)] py-2 px-4 sm:px-6 min-h-[36px] flex items-center font-body text-sm font-semibold"
      >
        <div className="w-full max-w-[var(--container)] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 leading-normal">
          <div className="flex items-start sm:items-center gap-2">
            <PhoneCall className="w-4 h-4 text-[var(--color-primary)] flex-shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span className="break-words">
              {t('nav.safetyHotline', 'Report a child safety concern: call Childline')}{' '}
              <a
                href="tel:1098"
                className="underline font-bold text-[var(--color-primary-deep)] hover:text-[var(--color-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded px-0.5"
              >
                1098
              </a>
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm font-bold">
            <span>
              {t('nav.emergency', 'Emergency')}{' '}
              <a
                href="tel:112"
                className="underline font-bold text-[var(--color-primary-deep)] hover:text-[var(--color-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded px-0.5"
              >
                112
              </a>
            </span>
          </div>
        </div>
      </aside>

      {/* Main header: sticky, 88px tall on desktop */}
      <header className="w-full bg-[var(--color-bg)] sticky top-0 z-40 border-b border-[var(--color-border)] h-[72px] lg:h-[88px] flex items-center">
        <nav
          aria-label="Main Navigation"
          className="w-full max-w-[var(--container)] mx-auto px-4 sm:px-6 lg:px-[clamp(16px,4.5vw,72px)] flex items-center justify-between gap-2 sm:gap-6"
        >
          {/* Brand Logo & Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 sm:gap-3.5 group focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-xl p-1 flex-shrink-0"
          >
            <img
              src="/images/logo-mark.png"
              alt=""
              role="presentation"
              width="40"
              height="40"
              className="w-9 h-9 sm:w-10 sm:h-10 object-contain group-hover:scale-105 transition-transform duration-150"
            />
            <div className="flex flex-col">
              <span className="font-display font-bold text-lg sm:text-2xl tracking-tight text-[var(--color-primary-deep)] leading-tight">
                VATSALYA
              </span>
              <span className="hidden min-[480px]:block font-sans font-medium text-xs sm:text-sm tracking-[0.08em] text-[var(--color-text-muted)] -mt-0.5">
                Every Child Matters
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links (Centered) */}
          <div className="hidden min-[1100px]:flex items-center gap-6 lg:gap-8 font-medium text-sm text-[var(--color-text)]">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative py-2 hover:text-[var(--color-primary)] transition-colors ${
                    isActive ? 'text-[var(--color-primary-deep)] font-semibold' : 'text-[var(--color-text-muted)]'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[var(--color-accent)] rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Action Group */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            {/* Language Switcher: compact "EN | मर" */}
            <button
              onClick={toggleLanguage}
              type="button"
              className="flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-cream text-xs sm:text-sm font-semibold text-[var(--color-text)] transition-colors focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] h-[38px] sm:h-[44px]"
              aria-label="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--color-primary)]" aria-hidden="true" />
              <span>{i18n.language === 'mr' ? 'मर' : 'EN'}</span>
            </button>

            {/* If logged in: Portal Button, otherwise Login and Apply pills */}
            {user && profile ? (
              <Link
                to={profile.role === 'admin' ? '/admin' : profile.role === 'coordinator' ? '/coord' : '/app'}
                className="px-3.5 sm:px-4 h-[38px] sm:h-[44px] rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-xs sm:text-sm shadow-sm transition-all focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] flex items-center gap-1.5"
              >
                <span>
                  {profile.role === 'admin'
                    ? 'Admin Panel'
                    : profile.role === 'coordinator'
                    ? 'Coordinator Portal'
                    : 'Volunteer Portal'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                {/* Outlined Login Pill: 108x44 on desktop, compact on mobile */}
                <Link
                  to="/login"
                  className="px-3 sm:w-[108px] h-[38px] sm:h-[44px] rounded-full border-2 border-[var(--color-primary)] text-[var(--color-primary)] font-semibold text-xs sm:text-sm hover:bg-[var(--tint-mint)] transition-colors focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] flex items-center justify-center"
                >
                  {t('nav.login', 'Login')}
                </Link>

                {/* Filled Get Started Pill: 128x44 */}
                <Link
                  to="/apply"
                  aria-label="Get started: apply as a volunteer"
                  className="hidden sm:flex w-[128px] h-[44px] rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-sm shadow-sm transition-all focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] items-center justify-center gap-1 group"
                >
                  <span>{t('nav.getStarted', 'Get Started')}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </>
            )}

            {/* Mobile menu hamburger toggle below 1100px */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="min-[1100px]:hidden p-1.5 sm:p-2 text-[var(--color-text)] hover:text-[var(--color-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-lg min-h-[38px] min-w-[38px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>

          </div>
        </nav>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <div className="min-[1100px]:hidden absolute top-full left-0 w-full bg-[var(--color-surface)] border-b border-[var(--color-border)] px-6 py-4 flex flex-col gap-3 shadow-lg z-50">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[var(--color-text)] font-medium hover:text-[var(--color-primary)] border-b border-[var(--color-border)]/50 text-base"
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <Link
                to="/apply"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Get started: apply as a volunteer"
                className="w-full h-[48px] rounded-full bg-[var(--color-primary)] text-white font-semibold text-sm shadow-sm hover:bg-[var(--color-primary-hover)] transition-colors flex items-center justify-center gap-2"
              >
                <span>{t('nav.getStarted', 'Get Started')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
