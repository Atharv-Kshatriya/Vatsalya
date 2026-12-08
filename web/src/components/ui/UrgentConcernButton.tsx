import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';

export const UrgentConcernButton: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Link
      to="/app/urgent"
      id="btn-urgent-concern"
      className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-2 sm:right-4 md:bottom-8 md:right-8 z-40 bg-danger text-white px-3 sm:px-4 py-3 rounded-full font-bold text-xs sm:text-sm shadow-raised hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 focus-visible:ring-4 focus-visible:ring-danger/40 min-h-[48px] max-w-[calc(100vw-1rem)] whitespace-normal text-center leading-tight"
      aria-label="Report Urgent Child Concern"
    >
      <AlertTriangle className="w-5 h-5 text-white animate-pulse" />
      <span>{t('urgent.button')}</span>
    </Link>
  );
};
