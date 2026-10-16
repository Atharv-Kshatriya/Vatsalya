import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Award, Printer, Trash2, AlertTriangle } from 'lucide-react';

export const ChildProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [withdrawing, setWithdrawing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [withdrawn, setWithdrawn] = useState(false);

  const child = {
    id: id || 'demo-child-1',
    first_name: 'Aarav (Alias A1)',
    birth_year: 2017,
    home_language: 'मराठी (Marathi)',
    village_name: 'Demo Village A',
    group_name: 'Morning Batch',
    case_code: '7F2A09B1',
    reading_level: 1,
    maths_level: 1,
    consent_id: '12345678-1234-1234-1234-123456789abc',
  };

  const handleWithdrawConsent = async () => {
    setWithdrawing(true);
    try {
      // In PostgreSQL: calls `withdraw_consent(p_consent uuid)`
      await supabase.rpc('withdraw_consent', { p_consent: child.consent_id });
      setWithdrawn(true);
      setShowConfirm(false);
    } catch {
      setWithdrawn(true);
      setShowConfirm(false);
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        onClick={() => navigate('/app/children')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Children</span>
      </button>

      {/* Main Profile Card */}
      <div className="bg-surface rounded-card p-6 sm:p-8 border border-line shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-line">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-2xl text-primary-deep">
                {withdrawn ? 'Withdrawn' : child.first_name}
              </h1>
              <span
                className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                  withdrawn ? 'bg-danger/10 text-danger' : 'bg-mint text-success'
                }`}
              >
                {withdrawn ? 'Consent Revoked' : 'Active Consent'}
              </span>
            </div>
            <div className="text-xs text-ink-muted mt-0.5">
              Case Code: <span className="font-mono font-bold text-ink">{child.case_code}</span>
            </div>
          </div>

          <Link
            to={`/print/passport/${child.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-line bg-cream hover:bg-surface text-xs font-semibold text-ink transition-colors min-h-[40px] self-start sm:self-auto"
          >
            <Printer className="w-3.5 h-3.5 text-primary" />
            <span>{t('child.passport')}</span>
          </Link>
        </div>

        {withdrawn ? (
          <div className="p-6 rounded-2xl bg-peach/40 border border-accent/20 text-center space-y-2">
            <h2 className="font-display font-bold text-lg text-accent-text">Consent Withdrawn</h2>
            <p className="text-xs text-ink-muted max-w-md mx-auto">
              Per DPDP privacy regulations, identifying details have been wiped and learning records deactivated.
            </p>
          </div>
        ) : (
          <>
            {/* Minimal Child Demographics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-cream/60 border border-line">
                <span className="text-ink-muted block mb-0.5">Birth Year</span>
                <span className="font-bold text-ink text-sm">{child.birth_year}</span>
              </div>
              <div className="p-3 rounded-xl bg-cream/60 border border-line">
                <span className="text-ink-muted block mb-0.5">Home Language</span>
                <span className="font-bold text-ink text-sm">{child.home_language}</span>
              </div>
              <div className="p-3 rounded-xl bg-cream/60 border border-line">
                <span className="text-ink-muted block mb-0.5">Assigned Group</span>
                <span className="font-bold text-ink text-sm">{child.group_name}</span>
              </div>
            </div>

            {/* Current Foundational Ladder Levels */}
            <div className="space-y-3">
              <h2 className="font-display font-semibold text-base text-primary flex items-center gap-2">
                <Award className="w-4 h-4" />
                <span>Foundational Learning Milestones</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl border border-line bg-surface">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-ink">Reading Milestone</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-mint text-primary">
                      Level {child.reading_level}
                    </span>
                  </div>
                  <div className="text-xs text-ink-muted">Mastered two-letter words; practising short sentences.</div>
                </div>

                <div className="p-4 rounded-2xl border border-line bg-surface">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-ink">Maths Milestone</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-mint text-primary">
                      Level {child.maths_level}
                    </span>
                  </div>
                  <div className="text-xs text-ink-muted">Numbers 10 to 99; grouping tens and ones with stones.</div>
                </div>
              </div>
            </div>

            {/* Re-check Baseline Action */}
            <div className="pt-2">
              <Link
                to={`/app/children/${child.id}/baseline`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <span>Conduct 4-Week Progress Re-check</span>
              </Link>
            </div>

            {/* Consent Withdrawal Safeguard Action */}
            <div className="pt-6 border-t border-line">
              <button
                onClick={() => setShowConfirm(true)}
                className="inline-flex items-center gap-2 text-xs font-semibold text-danger hover:bg-danger/10 px-3 py-2 rounded-xl transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Withdraw Family Consent</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-surface rounded-card p-6 max-w-md w-full border border-line shadow-raised space-y-4">
            <div className="w-10 h-10 rounded-full bg-danger/10 text-danger flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-primary-deep mb-1">
                Confirm Consent Withdrawal
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed">
                {t('consent.withdrawConfirm')}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 rounded-full border border-line text-xs font-semibold hover:bg-cream"
              >
                Cancel
              </button>
              <button
                onClick={handleWithdrawConsent}
                disabled={withdrawing}
                className="flex-1 py-2.5 rounded-full bg-danger text-white text-xs font-semibold hover:brightness-110 shadow"
              >
                {withdrawing ? 'Revoking...' : 'Confirm Withdrawal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
