import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserPlus, Search, ArrowRight, ShieldCheck, QrCode } from 'lucide-react';

export const ChildrenListPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
            {t('nav.children')}
          </h1>
          <p className="text-xs text-ink-muted">Assigned Village: Demo Village A • 6 Active Children</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/app/transfer/receive"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-primary/30 bg-mint text-primary hover:bg-mint/80 font-bold text-xs shadow-sm transition-all min-h-[44px]"
          >
            <QrCode className="w-4 h-4" />
            <span>Receive Migrant (Passport)</span>
          </Link>
          <Link
            to="/app/children/new"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-xs shadow-sm transition-all min-h-[44px]"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t('child.addNew')}</span>
          </Link>
        </div>
      </div>

      {/* Search and filters */}
      <div className="relative">
        <Search className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          placeholder="Search by first name or alias..."
          className="w-full pl-11 pr-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
        />
      </div>

      {/* Children List */}
      <div className="space-y-3">
        {['Aarav (Alias A1)', 'Pooja (Alias A2)', 'Sahil (Alias A3)', 'Meera (Alias A4)'].map((name, i) => (
          <div
            key={i}
            className="bg-surface rounded-card p-4 border border-line flex items-center justify-between hover:border-primary/40 transition-colors shadow-sm"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-base text-ink">{name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-mint text-success font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Consent Valid
                </span>
              </div>
              <div className="text-xs text-ink-muted mt-1">
                Reading Level: L1 • Maths Level: L1 • Case Code: #7F2A{i}
              </div>
            </div>

            <Link
              to={`/app/children/child-${i}`}
              className="w-10 h-10 rounded-full border border-line flex items-center justify-center text-ink hover:text-primary hover:bg-mint transition-colors"
              aria-label="View child profile"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};
