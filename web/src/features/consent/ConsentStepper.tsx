import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';

export interface ConsentData {
  consentId: string;
  givenBy: 'parent' | 'guardian' | 'caregiver';
  givenByName: string;
  method: 'spoken' | 'written' | 'thumbprint';
  witnessName?: string;
  language: 'mr' | 'en' | 'hi';
}

interface ConsentStepperProps {
  onConsentComplete: (data: ConsentData) => void;
}

export const ConsentStepper: React.FC<ConsentStepperProps> = ({ onConsentComplete }) => {
  const { t } = useTranslation();
  const [givenBy, setGivenBy] = useState<'parent' | 'guardian' | 'caregiver'>('parent');
  const [givenByName, setGivenByName] = useState('');
  const [method, setMethod] = useState<'spoken' | 'written' | 'thumbprint'>('spoken');
  const [witnessName, setWitnessName] = useState('');
  const [language, setLanguage] = useState<'mr' | 'en' | 'hi'>('mr');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!agreed) {
      setError('You must confirm that family consent has been obtained.');
      return;
    }

    if (method === 'thumbprint' && !witnessName.trim()) {
      setError('A witness name is legally required when thumbprint consent is used.');
      return;
    }

    const consentId = crypto.randomUUID();
    onConsentComplete({
      consentId,
      givenBy,
      givenByName: givenByName.trim(),
      method,
      witnessName: method === 'thumbprint' ? witnessName.trim() : undefined,
      language,
    });
  };

  return (
    <div className="bg-surface rounded-card p-6 sm:p-8 border-2 border-primary/20 shadow-card">
      <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-peach text-accent-text text-xs font-bold uppercase tracking-wider w-fit mb-3">
        <ShieldAlert className="w-4 h-4" />
        <span>{t('consent.step0')}</span>
      </div>

      <h2 className="font-display font-bold text-2xl text-primary-deep mb-2">
        Informed Family Consent
      </h2>
      <p className="text-xs text-ink-muted leading-relaxed mb-6">
        {t('consent.blocker')}
      </p>

      {error && (
        <div
          role="alert"
          className="p-3 mb-4 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs font-semibold flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              {t('consent.givenBy')}
            </label>
            <select
              value={givenBy}
              onChange={(e) => setGivenBy(e.target.value as typeof givenBy)}
              className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
            >
              <option value="parent">Parent</option>
              <option value="guardian">Legal Guardian</option>
              <option value="caregiver">Caregiver / Relative</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              {t('consent.givenByName')}
            </label>
            <input
              type="text"
              required
              value={givenByName}
              onChange={(e) => setGivenByName(e.target.value)}
              placeholder="e.g. Shanta Shinde"
              className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              {t('consent.method')}
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as typeof method)}
              className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
            >
              <option value="spoken">{t('consent.spoken')}</option>
              <option value="written">{t('consent.written')}</option>
              <option value="thumbprint">{t('consent.thumbprint')}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              {t('consent.language')}
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as typeof language)}
              className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
            >
              <option value="mr">मराठी (Marathi)</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        {method === 'thumbprint' && (
          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              {t('consent.witnessName')} *
            </label>
            <input
              type="text"
              required
              value={witnessName}
              onChange={(e) => setWitnessName(e.target.value)}
              placeholder="Community witness full name"
              className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
            />
          </div>
        )}

        <div className="bg-cream/60 p-4 rounded-xl border border-line">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              required
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
            />
            <span className="text-xs text-ink leading-relaxed font-medium">
              {t('consent.confirmText')}
            </span>
          </label>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow-sm transition-all min-h-[48px] flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Confirm Consent & Proceed to Child Info</span>
        </button>
      </form>
    </div>
  );
};
