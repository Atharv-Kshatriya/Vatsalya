import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../features/auth/AuthContext';
import { DEMO_CHILDREN, LEVEL_LABELS } from '../lib/demoData';
import { UserPlus, Search, ArrowRight, ShieldCheck, QrCode, Filter, BookOpen, Calculator } from 'lucide-react';

export const ChildrenListPage: React.FC = () => {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const [query, setQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'moved'>('all');

  const filtered = useMemo(() => {
    return DEMO_CHILDREN.filter((c) => {
      const matchQuery = !query || c.first_name.toLowerCase().includes(query.toLowerCase()) || c.case_code.toLowerCase().includes(query.toLowerCase());
      const matchStatus = filterStatus === 'all' || c.status === filterStatus;
      return matchQuery && matchStatus;
    });
  }, [query, filterStatus]);

  const activeCount = DEMO_CHILDREN.filter((c) => c.status === 'active').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
            {t('nav.children')}
          </h1>
          <p className="text-xs text-ink-muted">
            {profile?.full_name ? `${profile.full_name} • ` : ''}Wangad Village • {activeCount} active enrolled children
          </p>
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

      {/* Search + Filter row */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by first name, alias or case code…"
            className="w-full pl-11 pr-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
          />
        </div>
        <div className="flex items-center gap-1 bg-surface border border-line rounded-input px-1 text-xs">
          <Filter className="w-3.5 h-3.5 text-ink-muted ml-2 shrink-0" />
          {(['all', 'active', 'moved'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-2 rounded-lg capitalize transition-all min-h-[36px] font-medium ${
                filterStatus === s ? 'bg-primary text-white' : 'text-ink-muted hover:bg-cream'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Children List */}
      {filtered.length === 0 ? (
        <div className="bg-surface rounded-card p-10 border border-line text-center text-sm text-ink-muted">
          {query ? `No child found matching "${query}".` : t('empty.children')}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((child) => {
            const rlabel = LEVEL_LABELS[child.reading_level];
            const mlabel = LEVEL_LABELS[child.maths_level];
            return (
              <div
                key={child.id}
                className="bg-surface rounded-card p-4 border border-line flex items-center justify-between hover:border-primary/40 transition-colors shadow-sm"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-semibold text-base text-ink">{child.first_name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-mint text-success font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      Consent Valid
                    </span>
                    {child.attendance_rate < 70 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-peach text-accent-text font-semibold">
                        Low Attendance
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-ink-muted">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      <span className={rlabel.color}>{rlabel.reading}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calculator className="w-3 h-3" />
                      <span className={mlabel.color}>{mlabel.maths}</span>
                    </span>
                    <span className="font-mono">#{child.case_code}</span>
                    <span>{child.attendance_rate}% attendance</span>
                  </div>
                </div>

                <Link
                  to={`/app/children/${child.id}`}
                  className="ml-3 w-10 h-10 rounded-full border border-line flex items-center justify-center text-ink hover:text-primary hover:bg-mint transition-colors shrink-0"
                  aria-label={`View profile for ${child.first_name}`}
                >
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Count footer */}
      <p className="text-xs text-ink-muted text-right">
        Showing {filtered.length} of {DEMO_CHILDREN.length} children
      </p>
    </div>
  );
};
