import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import { DEMO_CHILDREN, LEVEL_LABELS } from '../lib/demoData';
import {
  ArrowLeft, Award, Printer, Trash2, AlertTriangle,
  BookOpen, Calculator, Calendar, ShieldCheck,
  TrendingUp,
} from 'lucide-react';

const SKILL_HISTORY = [
  { date: '2026-10-16', reading: 1, maths: 1, attendance: true },
  { date: '2026-10-15', reading: 1, maths: 1, attendance: true },
  { date: '2026-10-14', reading: 0, maths: 1, attendance: false },
  { date: '2026-10-13', reading: 0, maths: 0, attendance: true },
  { date: '2026-10-10', reading: 0, maths: 0, attendance: true },
];

export const ChildProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [withdrawing, setWithdrawing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [withdrawn, setWithdrawn] = useState(false);

  // Look up from demo data, fallback to first child
  const child = DEMO_CHILDREN.find((c) => c.id === id) || DEMO_CHILDREN[0];
  const rl = LEVEL_LABELS[child.reading_level];
  const ml = LEVEL_LABELS[child.maths_level];

  const handleWithdrawConsent = async () => {
    setWithdrawing(true);
    try {
      await supabase.rpc('withdraw_consent', { p_consent: child.consent_id });
    } catch {
      // demo / offline fallback
    }
    setWithdrawn(true);
    setShowConfirm(false);
    setWithdrawing(false);
  };

  if (withdrawn) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <button onClick={() => navigate('/app/children')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4" /><span>Back to Children</span>
        </button>
        <div className="bg-surface rounded-card p-10 border border-line text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-danger/10 text-danger flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="font-display font-bold text-xl text-primary-deep">Consent Withdrawn</h1>
          <p className="text-xs text-ink-muted max-w-sm mx-auto leading-relaxed">
            Per DPDP privacy regulations, identifying details have been wiped and learning records deactivated. The anonymous case code remains for audit only.
          </p>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-ink-muted bg-cream px-3 py-1.5 rounded-full border border-line">
            Case #{child.case_code} — anonymised
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button onClick={() => navigate('/app/children')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" /><span>Back to Children</span>
      </button>

      {/* Main Profile Card */}
      <div className="bg-surface rounded-card p-6 sm:p-8 border border-line shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-line">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="font-display font-bold text-2xl text-primary-deep">{child.first_name}</h1>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-mint text-success flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Active Consent
              </span>
            </div>
            <div className="text-xs text-ink-muted">
              Case Code: <span className="font-mono font-bold text-ink">#{child.case_code}</span>
              {' '}• {child.village_name}
            </div>
          </div>
          <Link
            to={`/print/passport/${child.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-line bg-cream hover:bg-surface text-xs font-semibold text-ink transition-colors min-h-[40px] self-start"
          >
            <Printer className="w-3.5 h-3.5 text-primary" />
            <span>{t('child.passport')}</span>
          </Link>
        </div>

        {/* Demographics grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {[
            { label: 'Birth Year', value: child.birth_year },
            { label: 'Home Language', value: child.home_language === 'mr' ? 'मराठी' : child.home_language === 'hi' ? 'हिंदी' : child.home_language },
            { label: 'Group', value: child.group_name.split('(')[0].trim() },
            { label: 'Attendance', value: `${child.attendance_rate}%` },
          ].map((item) => (
            <div key={item.label} className="p-3 rounded-xl bg-cream/60 border border-line">
              <span className="text-ink-muted block mb-0.5">{item.label}</span>
              <span className={`font-bold text-sm ${item.label === 'Attendance' && child.attendance_rate < 70 ? 'text-danger' : 'text-ink'}`}>{item.value}</span>
            </div>
          ))}
        </div>

        {/* Current Level Cards */}
        <div className="space-y-3">
          <h2 className="font-display font-semibold text-base text-primary flex items-center gap-2">
            <Award className="w-4 h-4" />
            <span>Foundational Learning Milestones</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl border border-line bg-surface">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-primary" /> Reading
                </span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-mint ${rl.color}`}>
                  Level {child.reading_level}
                </span>
              </div>
              <div className="text-xs text-ink-muted">{rl.reading}</div>
              {/* Level progress dots */}
              <div className="flex gap-1.5 mt-2">
                {[0,1,2,3].map((l) => (
                  <div key={l} className={`h-1.5 flex-1 rounded-full transition-all ${l <= child.reading_level ? 'bg-primary' : 'bg-line'}`} />
                ))}
              </div>
            </div>
            <div className="p-4 rounded-2xl border border-line bg-surface">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5 text-accent-text" /> Maths
                </span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-mint ${ml.color}`}>
                  Level {child.maths_level}
                </span>
              </div>
              <div className="text-xs text-ink-muted">{ml.maths}</div>
              <div className="flex gap-1.5 mt-2">
                {[0,1,2,3].map((l) => (
                  <div key={l} className={`h-1.5 flex-1 rounded-full transition-all ${l <= child.maths_level ? 'bg-accent' : 'bg-line'}`} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Session History */}
        <div className="space-y-3">
          <h2 className="font-display font-semibold text-base text-primary flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            <span>Recent Session History</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-ink-muted border-b border-line">
                  <th className="text-left pb-2 font-semibold flex items-center gap-1"><Calendar className="w-3 h-3" />Date</th>
                  <th className="text-center pb-2 font-semibold">Attended</th>
                  <th className="text-center pb-2 font-semibold">Reading</th>
                  <th className="text-center pb-2 font-semibold">Maths</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SKILL_HISTORY.map((row) => (
                  <tr key={row.date}>
                    <td className="py-2 font-mono text-ink-muted">{new Date(row.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                    <td className="py-2 text-center">
                      {row.attendance ? <span className="text-success font-bold">✓</span> : <span className="text-danger font-bold">✗</span>}
                    </td>
                    <td className="py-2 text-center">
                      <span className={`px-1.5 py-0.5 rounded-full font-semibold ${row.reading >= 1 ? 'bg-mint text-success' : 'bg-cream text-ink-muted'}`}>L{row.reading}</span>
                    </td>
                    <td className="py-2 text-center">
                      <span className={`px-1.5 py-0.5 rounded-full font-semibold ${row.maths >= 1 ? 'bg-mint text-success' : 'bg-cream text-ink-muted'}`}>L{row.maths}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-line">
          <Link
            to={`/app/children/${child.id}/baseline`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary bg-mint px-3 py-2 rounded-xl hover:bg-mint/80 transition-colors"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Conduct Re-check Baseline</span>
          </Link>
          <Link
            to={`/print/passport/${child.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink border border-line bg-surface px-3 py-2 rounded-xl hover:bg-cream transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-ink-muted" />
            <span>Print Learning Passport</span>
          </Link>
        </div>

        {/* Consent Withdrawal */}
        <div className="pt-4 border-t border-line">
          <button
            onClick={() => setShowConfirm(true)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-danger hover:bg-danger/10 px-3 py-2 rounded-xl transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Withdraw Family Consent</span>
          </button>
          <p className="text-[10px] text-ink-muted mt-1 ml-1">This action is irreversible and will anonymise all records for this child.</p>
        </div>
      </div>

      {/* Consent withdrawal modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-surface rounded-card p-6 max-w-md w-full border border-line shadow-raised space-y-4">
            <div className="w-10 h-10 rounded-full bg-danger/10 text-danger flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-primary-deep mb-1">Confirm Consent Withdrawal</h2>
              <p className="text-xs text-ink-muted leading-relaxed">{t('consent.withdrawConfirm')}</p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button onClick={() => setShowConfirm(false)} className="flex-1 py-2.5 rounded-full border border-line text-xs font-semibold hover:bg-cream">
                Cancel
              </button>
              <button
                onClick={handleWithdrawConsent}
                disabled={withdrawing}
                className="flex-1 py-2.5 rounded-full bg-danger text-white text-xs font-semibold hover:brightness-110 shadow disabled:opacity-60"
              >
                {withdrawing ? 'Revoking…' : 'Confirm Withdrawal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
