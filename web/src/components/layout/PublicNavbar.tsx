import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PhoneCall, Globe, Menu, X } from 'lucide-react';

export const PublicNavbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleLanguage = () => {
    const cycle: Record<string, string> = { en: 'mr', mr: 'hi', hi: 'en' };
    const nextLang = cycle[i18n.language] || 'en';
    i18n.changeLanguage(nextLang);
  };

  const getLanguageLabel = () => {
    if (i18n.language === 'mr') return 'मराठी';
    if (i18n.language === 'hi') return 'हिंदी';
    return 'English';
  };

  const navLinks = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.volunteers'), path: '/for-volunteers' },
    { name: 'How It Works', path: '/how-it-works' },
    { name: t('nav.partners'), path: '/partners' },
    { name: t('nav.about'), path: '/about' },
  ];

  return (
    <header className="w-full bg-cream sticky top-0 z-40 border-b border-line">
      {/* Top emergency safety alert strip */}
      <div className="bg-danger text-white text-xs py-1.5 px-4 font-medium flex items-center justify-between">
        <div className="container mx-auto flex items-center justify-between">
          <Link
            to="/safety"
            className="flex items-center gap-2 hover:underline focus-visible:ring-2 focus-visible:ring-white rounded px-1"
          >
            <PhoneCall className="w-3.5 h-3.5 text-white" />
            <span>{t('nav.reportConcern')}</span>
          </Link>
          <span className="hidden sm:inline font-mono tracking-tight">Childline: 1098 | Police: 112</span>
        </div>
      </div>

      {/* Main navigation bar */}
      <nav className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand Header Mark */}
        <Link to="/" className="flex items-center gap-2 sm:gap-3 group focus-visible:ring-2 focus-visible:ring-primary rounded-xl p-1 flex-shrink-0">
          <img
            src="/images/logo-mark.png"
            alt=""
            role="presentation"
            width="40"
            height="40"
            className="w-8 h-8 sm:w-10 sm:h-10 object-contain group-hover:scale-105 transition-transform duration-150"
          />
          <div>
            <div className="font-display font-bold text-lg sm:text-xl tracking-tight text-primary-deep leading-tight">VATSALYA</div>
            <div className="hidden min-[420px]:block font-sans font-medium text-[11px] sm:text-[13px] tracking-[0.08em] text-ink-muted -mt-0.5">Every Child Matters</div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden min-[1100px]:flex items-center gap-8 font-medium text-sm text-ink">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`relative py-1 hover:text-primary transition-colors ${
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
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border border-line text-xs font-semibold text-ink hover:bg-surface transition-colors focus-visible:ring-2 focus-visible:ring-primary min-h-[38px] sm:min-h-[40px]"
            aria-label="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-primary" />
            <span className="hidden min-[380px]:inline">{getLanguageLabel()}</span>
          </button>

          {/* Login Pill (Always visible) */}
          <Link
            to="/login"
            className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border-2 border-primary text-primary font-medium text-xs sm:text-sm hover:bg-mint transition-colors focus-visible:ring-2 focus-visible:ring-primary min-h-[38px] sm:min-h-[44px] flex items-center justify-center"
          >
            {t('nav.login')}
          </Link>

          {/* Join Volunteer (Desktop) */}
          <Link
            to="/apply"
            className="hidden sm:flex px-5 py-2 rounded-full bg-primary text-white font-medium text-sm hover:bg-primary-hover shadow-sm transition-all focus-visible:ring-2 focus-visible:ring-primary min-h-[44px] items-center justify-center"
          >
            {t('nav.join')}
          </Link>

          {/* Mobile menu hamburger toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-[1100px]:hidden p-1.5 sm:p-2 text-ink hover:text-primary focus-visible:ring-2 focus-visible:ring-primary rounded-lg min-h-[38px] min-w-[38px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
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
              className="py-2 text-ink font-medium hover:text-primary border-b border-line/40 text-base"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            <Link
              to="/apply"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 rounded-full bg-primary text-white text-center font-medium shadow-sm hover:bg-primary-hover transition-colors"
            >
              {t('nav.join')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
