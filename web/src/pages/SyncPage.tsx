import React from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshCw, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

export const SyncPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-primary-deep">
            Offline Outbox & Sync
          </h1>
          <p className="text-xs text-ink-muted">Encrypted on device • Upserted idempotently upon reconnection</p>
        </div>
        <button
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-white text-xs font-semibold hover:bg-primary-hover shadow-sm min-h-[40px]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sync Now</span>
        </button>
      </div>

      {/* Sync Status Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface rounded-2xl p-4 border border-line text-center">
          <div className="w-8 h-8 rounded-full bg-mint text-success flex items-center justify-center mx-auto mb-1">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="text-xl font-bold text-ink">14</div>
          <div className="text-[11px] text-ink-muted">Synced Items</div>
        </div>

        <div className="bg-surface rounded-2xl p-4 border border-line text-center">
          <div className="w-8 h-8 rounded-full bg-peach text-accent-text flex items-center justify-center mx-auto mb-1">
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-xl font-bold text-ink">0</div>
          <div className="text-[11px] text-ink-muted">Pending Outbox</div>
        </div>

        <div className="bg-surface rounded-2xl p-4 border border-line text-center">
          <div className="w-8 h-8 rounded-full bg-danger/10 text-danger flex items-center justify-center mx-auto mb-1">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div className="text-xl font-bold text-ink">0</div>
          <div className="text-[11px] text-ink-muted">Failed Queue</div>
        </div>
      </div>

      <div className="bg-surface rounded-card p-6 border border-line shadow-card text-center text-xs text-ink-muted">
        <p>{t('synced')}</p>
      </div>
    </div>
  );
};
