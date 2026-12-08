import React from 'react';
import { Outlet, Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BottomNav } from './BottomNav';
import { UrgentConcernButton } from '../ui/UrgentConcernButton';
import { OfflineBanner } from '../feedback/OfflineBanner';
import { useAuth } from '../../features/auth/AuthContext';
import {
  Globe, User, ShieldAlert, ArrowLeft, Home,
  CalendarDays, Users, CalendarCheck, ClipboardCheck,
  MoreHorizontal, LayoutDashboard, UserCheck, Layers,
  ChevronRight, Shield,
} from 'lucide-react';

interface AppShellProps {
  userRole?: 'volunteer' | 'coordinator' | 'admin';
}

export const AppShell: React.FC<AppShellProps> = ({ userRole = 'volunteer' }) => {
  const { i18n, t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { profile } = useAuth();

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

  const isPublicPage = [
    '/', '/safety', '/privacy', '/about', '/volunteers',
    '/partners', '/resources', '/login', '/apply'
  ].includes(location.pathname);

  // Check if we are on a deeper subpage to show back navigation
  const isRootPortalPage = location.pathname === '/app' || location.pathname === '/coord';

  // Desktop navigation links
  const volunteerDesktopLinks = [
    { to: '/app', icon: CalendarDays, label: t('nav.today', "Today's Plan"), end: true },
    { to: '/app/children', icon: Users, label: t('nav.children', 'Children') },
    { to: '/app/attendance', icon: CalendarCheck, label: t('nav.attendance', 'Attendance Sheet') },
    { to: '/app/sync', icon: ClipboardCheck, label: t('nav.log', 'Sync & Queue') },
    { to: '/app/more', icon: MoreHorizontal, label: t('nav.more', 'More') },
  ];

  const coordinatorDesktopLinks = [
    { to: '/coord', icon: LayoutDashboard, label: t('nav.overview', 'Overview'), end: true },
    { to: '/coord/volunteers', icon: UserCheck, label: t('nav.volunteers', 'Volunteers') },
    { to: '/coord/groups', icon: Layers, label: t('nav.groups', 'Groups') },
    { to: '/coord/attendance', icon: CalendarCheck, label: t('nav.volunteerAttendance', 'Volunteer Attendance') },
    { to: '/coord/analytics', icon: ClipboardCheck, label: t('nav.analytics', 'Analytics') },
    { to: '/coord/urgent', icon: ShieldAlert, label: t('nav.urgent', 'Urgent Concerns') },
  ];

  const desktopLinks = userRole === 'coordinator' ? coordinatorDesktopLinks : volunteerDesktopLinks;

  // Format breadcrumbs from pathname
  const pathSegments = location.pathname.split('/').filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <OfflineBanner />

      {/* App Top Bar */}
      <header className="h-16 bg-surface border-b border-line px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-sm">
        {/* Left: Brand + Role Badge */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={userRole === 'coordinator' ? '/coord' : '/app'}
            className="flex items-center gap-2 group shrink-0"
          >
            <img
              src="/images/logo-mark.png"
              alt=""
              role="presentation"
              width="34"
              height="34"
              className="w-[34px] h-[34px] object-contain group-hover:scale-105 transition-transform"
            />
            <span className="font-display font-bold text-base sm:text-lg text-primary-deep">VATSALYA</span>
            <span className="hidden min-[400px]:inline-flex text-[11px] px-2 py-0.5 rounded-full bg-mint text-primary font-bold uppercase tracking-wider">
              {userRole}
            </span>
          </Link>

          {/* Quick Return to Public Site */}
          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-primary transition-colors border-l border-line pl-3"
            title="Return to Public Website"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Website</span>
          </Link>
        </div>

        {/* Center: Desktop Navigation Bar */}
        <nav
          aria-label="Desktop Portal Navigation"
          className="hidden md:flex items-center gap-1 bg-cream/70 p-1 rounded-xl border border-line"
        >
          {desktopLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-primary text-white shadow-xs'
                      : 'text-ink-muted hover:text-ink hover:bg-surface'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right Action Group */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Quick link to Admin Panel if admin */}
          {profile?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden lg:inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-danger/10 text-danger border border-danger/20 hover:bg-danger/20 transition-colors"
            >
              <Shield className="w-3 h-3" />
              <span>Admin Panel</span>
            </Link>
          )}

          {/* 1098 Emergency hotline */}
          <Link
            to="/safety"
            className="flex items-center gap-1 text-xs font-semibold text-danger bg-danger/10 px-2.5 py-1 rounded-full hover:bg-danger/20 transition-colors"
            title="Childline 1098"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">1098</span>
          </Link>

          {/* Language toggle */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full border border-line text-xs font-semibold hover:bg-mint transition-colors min-h-[36px]"
            aria-label="Switch Language"
          >
            <Globe className="w-3.5 h-3.5 text-primary" />
            <span>{getLangBadge()}</span>
          </button>

          {/* Profile link */}
          <Link
            to="/app/more"
            className="w-9 h-9 rounded-full bg-cream border border-line flex items-center justify-center text-ink hover:text-primary transition-colors"
            aria-label="User Profile and Settings"
          >
            <User className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Subheader Breadcrumbs & Back Navigation (Visible on all sub-pages) */}
      {!isRootPortalPage && !isPublicPage && (
        <div className="bg-surface/80 border-b border-line px-4 py-2 sticky top-16 z-20 backdrop-blur-xs">
          <div className="max-w-5xl mx-auto flex items-center justify-between text-xs">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-primary-deep transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-ink-muted overflow-x-auto text-[11px]">
              <Link to={userRole === 'coordinator' ? '/coord' : '/app'} className="hover:text-ink">
                {userRole === 'coordinator' ? 'Coordinator' : 'Volunteer'}
              </Link>
              {pathSegments.slice(1).map((segment, idx) => (
                <React.Fragment key={segment}>
                  <ChevronRight className="w-3 h-3 text-ink-muted/50" />
                  <span className={idx === pathSegments.length - 2 ? 'font-semibold text-ink capitalize' : 'capitalize'}>
                    {segment.replace(/-/g, ' ')}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 pb-40">
        <Outlet />
      </main>

      {/* Floating Urgent Concern Button */}
      {!isPublicPage && <UrgentConcernButton />}

      {/* Mobile Bottom Navigation (Shown for both volunteer and coordinator on mobile) */}
      {!isPublicPage && <BottomNav role={userRole} />}
    </div>
  );
};
