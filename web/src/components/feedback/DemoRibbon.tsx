import React from 'react';
import { useTranslation } from 'react-i18next';
import { isDemoMode } from '../../lib/supabase';
import { AlertCircle } from 'lucide-react';

export const DemoRibbon: React.FC = () => {
  const { t } = useTranslation();

  if (!isDemoMode) return null;

  return (
    <div
      role="banner"
      className="bg-accent-text text-white px-4 py-1 text-center text-xs font-semibold tracking-wider uppercase flex items-center justify-center gap-2 select-none shadow-sm z-50 sticky top-0"
    >
      <AlertCircle className="w-3.5 h-3.5" />
      <span>{t('demo.ribbon')}</span>
    </div>
  );
};
