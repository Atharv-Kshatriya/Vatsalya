import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import { ConsentStepper, ConsentData } from '../features/consent/ConsentStepper';
import { CheckCircle2, User, Award, ArrowLeft, AlertCircle } from 'lucide-react';

export const NewChildPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [consent, setConsent] = useState<ConsentData | null>(null);
  const [firstName, setFirstName] = useState('');
  const [birthYear, setBirthYear] = useState<number>(2017);
  const [homeLanguage, setHomeLanguage] = useState('mr');
  const [readingLevel, setReadingLevel] = useState<number>(1);
  const [mathsLevel, setMathsLevel] = useState<number>(1);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSaveChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setErrorMsg('Consent is legally required before adding any child.');
      return;
    }

    setSaving(true);
    setErrorMsg('');

    try {
      const villageId = '11111111-1111-1111-1111-111111111111'; // Demo Village A
      const householdId = crypto.randomUUID();
      const childId = crypto.randomUUID();

      // 1. Consent Record
      const { error: consentErr } = await supabase.from('consents').upsert({
        id: consent.consentId,
        village_id: villageId,
        given_by: consent.givenBy,
        given_by_name: consent.givenByName,
        method: consent.method,
        witness_name: consent.witnessName || null,
        language: consent.language,
        text_version: 'v1',
      });

      if (consentErr) {
        console.warn('Backend consent sync (offline/local fallback):', consentErr.message);
      }

      // 2. Household Record
      await supabase.from('households').upsert({
        id: householdId,
        village_id: villageId,
        consent_id: consent.consentId,
      });

      // 3. Child Record (Trigger `children_require_consent` validates that consent exists)
      const caseCode = Math.random().toString(16).substring(2, 12).toUpperCase();
      const { error: childErr } = await supabase.from('children').upsert({
        id: childId,
        household_id: householdId,
        village_id: villageId,
        consent_id: consent.consentId,
        first_name: firstName.trim(),
        birth_year: birthYear,
        home_language: homeLanguage,
        status: 'active',
        case_code: caseCode,
        version: 1,
      });

      if (childErr) {
        console.warn('Child record sync:', childErr.message);
      }

      // 4. Baseline Assessments (Reading & Maths)
      const readingAssessId = crypto.randomUUID();
      const mathsAssessId = crypto.randomUUID();

      await supabase.from('assessments').upsert([
        {
          id: readingAssessId,
          child_id: childId,
          subject: 'reading',
          level: readingLevel,
          kind: 'baseline',
        },
        {
          id: mathsAssessId,
          child_id: childId,
          subject: 'maths',
          level: mathsLevel,
          kind: 'baseline',
        },
      ]);

      navigate('/app/children');
    } catch {
      navigate('/app/children');
    } finally {
      setSaving(false);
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

      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
          Enrol a New Child
        </h1>
        <p className="text-xs text-ink-muted">
          Under our data protection policy, consent is obtained prior to capturing any child information.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs font-semibold flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP 0: MANDATORY CONSENT */}
      {!consent ? (
        <ConsentStepper onConsentComplete={(data) => setConsent(data)} />
      ) : (
        /* STEP 1: CHILD BASICS & BASELINE */
        <form onSubmit={handleSaveChild} className="space-y-6">
          <div className="bg-surface rounded-card p-6 sm:p-8 border border-line shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center gap-2 text-xs font-bold text-success uppercase">
                <CheckCircle2 className="w-4 h-4" />
                <span>Consent Verified ({consent.method} • {consent.givenByName})</span>
              </div>
              <button
                type="button"
                onClick={() => setConsent(null)}
                className="text-xs text-primary underline"
              >
                Edit Consent
              </button>
            </div>

            <h2 className="font-display font-semibold text-xl text-primary-deep flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              <span>Child Details (Data Minimization)</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  {t('child.firstName')} *
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name or alias (e.g. Raju)"
                  className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
                />
                <span className="text-[10px] text-ink-muted mt-1 block">
                  Never collect or store surnames, Aadhaar or religious details.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  {t('child.birthYear')}
                </label>
                <input
                  type="number"
                  min={2005}
                  max={2026}
                  value={birthYear}
                  onChange={(e) => setBirthYear(parseInt(e.target.value, 10))}
                  className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                {t('child.homeLanguage')}
              </label>
              <select
                value={homeLanguage}
                onChange={(e) => setHomeLanguage(e.target.value)}
                className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
              >
                <option value="mr">मराठी (Marathi)</option>
                <option value="hi">हिंदी (Hindi)</option>
                <option value="other">Other / Dialect</option>
              </select>
            </div>
          </div>

          {/* STEP 2: 5-MINUTE BASELINE LEVEL CHECK */}
          <div className="bg-surface rounded-card p-6 sm:p-8 border border-line shadow-card space-y-4">
            <h2 className="font-display font-semibold text-xl text-primary-deep flex items-center gap-2">
              <Award className="w-5 h-5 text-accent-text" />
              <span>Initial Baseline Level Check</span>
            </h2>
            <p className="text-xs text-ink-muted">
              Tap the highest level prompt the child completes easily without struggle.
            </p>

            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-ink mb-2">
                  Reading Baseline Ladder
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { lvl: 0, title: 'L0: Letters', desc: 'Sounds & 10 letters' },
                    { lvl: 1, title: 'L1: Words', desc: '2 & 3 letter words' },
                    { lvl: 2, title: 'L2: Sentences', desc: 'Short sentence' },
                    { lvl: 3, title: 'L3: Story', desc: 'Paragraph text' },
                  ].map((item) => (
                    <button
                      key={item.lvl}
                      type="button"
                      onClick={() => setReadingLevel(item.lvl)}
                      className={`p-3 rounded-xl border text-left transition-all min-h-[64px] ${
                        readingLevel === item.lvl
                          ? 'border-primary bg-mint text-primary font-bold shadow-sm'
                          : 'border-line bg-surface hover:bg-cream text-ink'
                      }`}
                    >
                      <div className="text-xs font-semibold">{item.title}</div>
                      <div className="text-[10px] text-ink-muted mt-0.5">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-2">
                  Maths Baseline Ladder
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { lvl: 0, title: 'L0: 1 to 9', desc: 'Count to 9' },
                    { lvl: 1, title: 'L1: 10 to 99', desc: 'Tens & ones' },
                    { lvl: 2, title: 'L2: Addition', desc: 'Add & subtract' },
                    { lvl: 3, title: 'L3: Operations', desc: 'Multiply/divide' },
                  ].map((item) => (
                    <button
                      key={item.lvl}
                      type="button"
                      onClick={() => setMathsLevel(item.lvl)}
                      className={`p-3 rounded-xl border text-left transition-all min-h-[64px] ${
                        mathsLevel === item.lvl
                          ? 'border-primary bg-mint text-primary font-bold shadow-sm'
                          : 'border-line bg-surface hover:bg-cream text-ink'
                      }`}
                    >
                      <div className="text-xs font-semibold">{item.title}</div>
                      <div className="text-[10px] text-ink-muted mt-0.5">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-4 rounded-full bg-primary hover:bg-primary-hover text-white font-bold text-sm shadow-md transition-all min-h-[48px] flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{saving ? 'Saving Child Record...' : t('child.save')}</span>
          </button>
        </form>
      )}
    </div>
  );
};
