import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  CalendarDays, Users, ClipboardCheck, MoreHorizontal,
  CalendarCheck, LayoutDashboard, UserCheck, Layers, ShieldAlert,
} from 'lucide-react';

interface BottomNavProps {
  role?: 'volunteer' | 'coordinator' | 'admin';
}

export const BottomNav: React.FC<BottomNavProps> = ({ role = 'volunteer' }) => {
  const { t } = useTranslation();

  const volunteerItems = [
    { to: '/app', icon: CalendarDays, label: t('nav.today', 'Today'), end: true },
    { to: '/app/children', icon: Users, label: t('nav.children', 'Children') },
    { to: '/app/attendance', icon: CalendarCheck, label: t('nav.attendance', 'Attendance') },
    { to: '/app/sync', icon: ClipboardCheck, label: t('nav.log', 'Sync') },
    { to: '/app/more', icon: MoreHorizontal, label: t('nav.more', 'More') },
  ];

  const coordinatorItems = [
    { to: '/coord', icon: LayoutDashboard, label: t('nav.overview', 'Overview'), end: true },
    { to: '/coord/volunteers', icon: UserCheck, label: t('nav.volunteers', 'Volunteers') },
    { to: '/coord/groups', icon: Layers, label: t('nav.groups', 'Groups') },
    { to: '/coord/attendance', icon: CalendarCheck, label: t('nav.attendance', 'Duty Sheet') },
    { to: '/coord/urgent', icon: ShieldAlert, label: t('nav.urgent', 'Urgent') },
  ];

  const navItems = role === 'coordinator' ? coordinatorItems : volunteerItems;

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-line z-30 flex items-center justify-around px-1 sm:px-2 shadow-raised md:hidden">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center min-w-[50px] min-h-[48px] py-1 px-1.5 rounded-lg transition-colors ${
                isActive ? 'text-primary font-semibold' : 'text-ink-muted hover:text-ink'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                <span className="text-[10px] leading-tight tracking-tight text-center truncate max-w-[64px]">
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
};
