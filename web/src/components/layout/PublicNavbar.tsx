import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PhoneCall, Globe, Menu, X, ArrowRight } from 'lucide-react';

export const PublicNavbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'mr' ? 'en' : 'mr';
    i18n.changeLanguage(nextLang);
  };

  const getLanguageLabel = () => {
    return i18n.language === 'mr' ? 'मराठी' : 'English';
  };

  const navLinks = [
    { name: t('nav.home') || 'Home', path: '/' },
    { name: 'For Volunteers', path: '/for-volunteers' },
    { name: 'How It Works', path: '/how-it-works' },
    { name: 'For Partners', path: '/partners' },
    { name: 'About', path: '/about' },
  ];

  return (
    <div className="w-full">
      {/* Top emergency safety alert strip: NOT sticky, scrolls away per C1 */}
      <aside
        aria-label="Child safety emergency hotline"
        className="w-full bg-peach border-b border-line text-primary-deep py-2 px-4 sm:px-6 min-h-[40px] flex items-center font-body text-sm font-semibold"
      >
        <div className="w-full max-w-[1280px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 leading-normal">
          <div className="flex items-start sm:items-center gap-2">
            <PhoneCall className="w-4 h-4 text-primary flex-shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span className="break-words">
              Report a child safety concern: call Childline{' '}
              <a
                href="tel:1098"
                className="underline font-bold text-primary-deep hover:text-primary focus-visible:ring-2 focus-visible:ring-primary rounded px-0.5"
              >
                1098
              </a>
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-sm">
            <span>
              Childline{' '}
              <a
                href="tel:1098"
                className="underline font-bold text-primary-deep hover:text-primary focus-visible:ring-2 focus-visible:ring-primary rounded px-0.5"
              >
                1098
              </a>
            </span>
            <span aria-hidden="true" className="text-line-dark">|</span>
            <span>
              Emergency{' '}
              <a
                href="tel:112"
                className="underline font-bold text-primary-deep hover:text-primary focus-visible:ring-2 focus-visible:ring-primary rounded px-0.5"
              >
                112
              </a>
            </span>
          </div>
        </div>
      </aside>

      {/* Main navigation bar: sticky */}
      <header className="w-full bg-cream sticky top-0 z-40 border-b border-line">
        <nav
          aria-label="Main Navigation"
          className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-4"
        >
          {/* Brand Header Mark: at least 32px tall, live text */}
          <Link
            to="/"
            className="flex items-center gap-2 sm:gap-3 group focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1 flex-shrink-0"
          >
            <img
              src="/images/logo-mark.png"
              alt=""
              role="presentation"
              width="40"
              height="40"
              className="w-8 h-8 sm:w-10 sm:h-10 object-contain group-hover:scale-105 transition-transform duration-150"
            />
            <div>
              <div className="font-display font-bold text-lg sm:text-2xl tracking-tight text-primary-deep leading-tight">
                VATSALYA
              </div>
              <div className="hidden min-[480px]:block font-sans font-medium text-sm tracking-[0.08em] text-ink-muted -mt-0.5">
                Every Child Matters
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden min-[1100px]:flex items-center gap-7 font-medium text-sm text-ink">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative py-1.5 hover:text-primary transition-colors ${
                    isActive ? 'text-primary font-semibold' : 'text-ink-muted'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              type="button"
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full border border-line bg-surface/80 hover:bg-surface text-sm font-semibold text-ink transition-colors focus-visible:ring-2 focus-visible:ring-primary min-h-[44px]"
              aria-label="Switch Language"
            >
              <Globe className="w-4 h-4 text-primary" aria-hidden="true" />
              <span className="hidden min-[380px]:inline">{getLanguageLabel()}</span>
            </button>

            {/* Outlined Login Pill (Always visible) */}
            <Link
              to="/login"
              className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full border-2 border-primary text-primary font-medium text-sm hover:bg-mint transition-colors focus-visible:ring-2 focus-visible:ring-primary min-h-[44px] sm:min-h-[48px] flex items-center justify-center"
            >
              {t('nav.login') || 'Log In'}
            </Link>

            {/* Join as a Volunteer (Desktop) */}
            <Link
              to="/apply"
              className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow-sm transition-all focus-visible:ring-2 focus-visible:ring-primary min-h-[48px] justify-center"
            >
              <span>{t('nav.join') || 'Join as a Volunteer'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {/* Mobile menu hamburger toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="min-[1100px]:hidden p-1.5 sm:p-2 text-ink hover:text-primary focus-visible:ring-2 focus-visible:ring-primary rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="min-[1100px]:hidden bg-surface border-b border-line px-6 py-4 flex flex-col gap-3 shadow-lg">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-ink font-medium hover:text-primary border-b border-line/40 text-base"
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <Link
                to="/apply"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 rounded-full bg-primary text-white text-center font-semibold text-sm shadow-sm hover:bg-primary-hover transition-colors min-h-[48px] flex items-center justify-center gap-2"
              >
                <span>{t('nav.join') || 'Join as a Volunteer'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
