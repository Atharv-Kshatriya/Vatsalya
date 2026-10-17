import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BottomNav } from './BottomNav';
import { UrgentConcernButton } from '../ui/UrgentConcernButton';
import { DemoRibbon } from '../feedback/DemoRibbon';
import { OfflineBanner } from '../feedback/OfflineBanner';
import { Globe, User, ShieldAlert } from 'lucide-react';

interface AppShellProps {
  userRole?: 'volunteer' | 'coordinator' | 'admin';
}

export const AppShell: React.FC<AppShellProps> = ({ userRole = 'volunteer' }) => {
  const { i18n } = useTranslation();
  const location = useLocation();

  const toggleLanguage = () => {
    const cycle: Record<string, string> = { en: 'mr', mr: 'hi', hi: 'en' };
    const nextLang = cycle[i18n.language] || 'en';
    i18n.changeLanguage(nextLang);
  };

  const getLangBadge = () => {
    if (i18n.language === 'mr') return 'मराठी';
    if (i18n.language === 'hi') return 'हिंदी';
    return 'EN';
  };

  const isPublicPage = ['/', '/safety', '/privacy', '/about', '/volunteers', '/partners', '/resources', '/login', '/apply'].includes(
    location.pathname
  );

  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <DemoRibbon />
      <OfflineBanner />

      {/* App Top Bar */}
      <header className="h-16 bg-surface border-b border-line px-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <Link to={userRole === 'coordinator' ? '/coord' : '/app'} className="flex items-center gap-2.5">
          <img
            src="/images/logo-mark.png"
            alt=""
            role="presentation"
            width="34"
            height="34"
            className="w-[34px] h-[34px] object-contain"
          />
          <span className="font-display font-bold text-lg text-primary-deep">VATSALYA</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-mint text-primary font-medium capitalize">
            {userRole}
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to="/safety"
            className="flex items-center gap-1 text-xs font-semibold text-danger bg-danger/10 px-2.5 py-1 rounded-full hover:bg-danger/20 transition-colors"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">1098</span>
          </Link>
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full border border-line text-xs font-medium hover:bg-mint transition-colors"
            aria-label="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-primary" />
            <span>{getLangBadge()}</span>
          </button>
          <Link
            to="/app/more"
            className="w-9 h-9 rounded-full bg-cream border border-line flex items-center justify-center text-ink hover:text-primary transition-colors"
            aria-label="User Profile and More"
          >
            <User className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Main Content Area - with 160px bottom padding for floating urgent button & bottom nav */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 pb-40">
        <Outlet />
      </main>

      {/* Floating Urgent Concern Button (Visible on all non-public screens) */}
      {!isPublicPage && <UrgentConcernButton />}

      {/* Volunteer Mobile Bottom Navigation */}
      {!isPublicPage && userRole === 'volunteer' && <BottomNav />}
    </div>
  );
};
