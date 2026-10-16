import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Users, ClipboardCheck, MoreHorizontal } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { t } = useTranslation();

  const navItems = [
    { to: '/app', icon: CalendarDays, label: t('nav.today'), end: true },
    { to: '/app/children', icon: Users, label: t('nav.children') },
    { to: '/app/sync', icon: ClipboardCheck, label: t('nav.log') },
    { to: '/app/more', icon: MoreHorizontal, label: t('nav.more') },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-line z-30 flex items-center justify-around px-2 shadow-raised md:hidden">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center min-w-[56px] min-h-[48px] py-1 px-2 rounded-lg transition-colors ${
                isActive ? 'text-primary font-semibold' : 'text-ink-muted hover:text-ink'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`w-5 h-5 mb-1 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                <span className="text-[11px] leading-tight tracking-tight">{item.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
};
