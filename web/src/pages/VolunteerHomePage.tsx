import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, Play, Sparkles, BookOpen, Clock, QrCode, UserPlus } from 'lucide-react';

export const VolunteerHomePage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      {/* Volunteer Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
            {t('greeting', { name: 'Savitri' })}
          </h1>
          <p className="text-xs text-ink-muted">Village: Demo Village A • Group: Morning Batch (Grade 1-2)</p>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint border border-primary/20 text-xs font-semibold text-primary self-start sm:self-auto">
          <Clock className="w-3.5 h-3.5" />
          <span>Next Session: Today, 4:00 PM</span>
        </div>
      </div>

      {/* Today's Teaching Plan Card */}
      <div className="bg-surface rounded-card p-6 border-2 border-primary/20 shadow-card hover:border-primary/40 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint text-primary text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('plan.ready')}</span>
          </div>
          <span className="text-xs text-ink-muted font-medium">60 Minute Session</span>
        </div>

        <h2 className="font-display font-semibold text-xl sm:text-2xl text-primary-deep mb-2">
          Make Tens with Stones & Two-Letter Words
        </h2>

        <p className="text-sm text-ink-muted leading-relaxed mb-6">
          Reading focus: R1-01 (Two-letter word blending). Maths focus: M1-02 (Grouping tens and ones up to 30).
        </p>

        {/* Bring materials banner */}
        <div className="bg-cream rounded-2xl p-4 border border-line mb-6 flex items-start gap-3">
          <BookOpen className="w-5 h-5 text-accent-text shrink-0 mt-0.5" />
          <div className="text-xs text-ink">
            <span className="font-bold text-accent-text uppercase block mb-0.5">{t('plan.bring')}</span>
            <span>30 small stones or seeds per pair of children, slate or chalk.</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/app/teach/demo-plan-id"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow-md transition-all min-h-[48px]"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>{t('plan.startTeaching')}</span>
          </Link>

          <Link
            to="/app/plan/today"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-line bg-surface hover:bg-cream text-ink font-semibold text-sm transition-colors min-h-[48px]"
          >
            <Calendar className="w-4 h-4 text-ink-muted" />
            <span>Plan Overview & Swap</span>
          </Link>
        </div>
      </div>

      {/* Quick Field Operations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <Link
          to="/app/transfer/receive"
          className="p-4 rounded-xl border border-primary/20 bg-surface hover:border-primary/50 shadow-sm flex items-center justify-between transition-all"
        >
          <div>
            <div className="font-bold text-sm text-primary-deep flex items-center gap-1.5 mb-0.5">
              <QrCode className="w-4 h-4 text-primary" />
              <span>Receive Migrant Child</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-mint text-primary">Passport QR</span>
            </div>
            <p className="text-xs text-ink-muted">Scan or enter case code from child's Learning Passport</p>
          </div>
          <span className="w-8 h-8 rounded-full bg-cream flex items-center justify-center text-primary font-bold">→</span>
        </Link>

        <Link
          to="/app/children/new"
          className="p-4 rounded-xl border border-line bg-surface hover:border-primary/50 shadow-sm flex items-center justify-between transition-all"
        >
          <div>
            <div className="font-bold text-sm text-ink flex items-center gap-1.5 mb-0.5">
              <UserPlus className="w-4 h-4 text-accent-text" />
              <span>Add Child (Consent-First)</span>
            </div>
            <p className="text-xs text-ink-muted">Verify guardian permission & run baseline level check</p>
          </div>
          <span className="w-8 h-8 rounded-full bg-cream flex items-center justify-center text-ink-muted font-bold">→</span>
        </Link>
      </div>
    </div>
  );
};
