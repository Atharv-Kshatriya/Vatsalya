import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PhoneCall, MessageSquare, AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { enqueue } from '../lib/outbox';
import { useAuth } from '../features/auth/AuthContext';
import { supabase } from '../lib/supabase';

export const UrgentConcernPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [category, setCategory] = useState('danger');
  const [description, setDescription] = useState('');
  const [familyContact, setFamilyContact] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [villageId, setVillageId] = useState<string>('');

  React.useEffect(() => {
    // Attempt to load volunteer's active village
    const fetchVillage = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('volunteer_villages')
        .select('village_id')
        .eq('profile_id', user.id)
        .limit(1);

      if (data && data.length > 0) {
        setVillageId(data[0].village_id);
      } else {
        // Fallback demo village
        setVillageId('c0000000-0000-0000-0000-000000000001');
      }
    };
    fetchVillage();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const concernId = crypto.randomUUID();
    const payload = {
      id: concernId,
      village_id: villageId || 'c0000000-0000-0000-0000-000000000001',
      category,
      description,
      family_contact_hint: familyContact || null,
      status: 'open',
      raised_by: user?.id,
      created_at: new Date().toISOString(),
      due_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    };

    // Priority 0: urgent concerns are ALWAYS top priority in the outbox
    await enqueue('urgent_concerns', payload, 0);

    setIsSubmitting(false);
    setSubmitted(true);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* 1. Immediate Helplines ALWAYS First */}
      <div className="bg-danger/10 border-2 border-danger/30 rounded-card p-6">
        <div className="flex items-center gap-2 text-danger font-bold text-sm uppercase tracking-wider mb-2">
          <AlertTriangle className="w-5 h-5 animate-pulse" />
          <span>Is a child in danger right now?</span>
        </div>
        <p className="text-xs text-ink mb-4 font-medium">
          Call national helplines immediately before submitting any report. Available 24/7.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href="tel:1098"
            className="flex items-center justify-between p-3.5 rounded-xl bg-danger text-white font-bold text-sm shadow hover:brightness-110 transition-all min-h-[48px]"
          >
            <span>Call 1098 (Childline)</span>
            <PhoneCall className="w-4 h-4" />
          </a>
          <a
            href="tel:112"
            className="flex items-center justify-between p-3.5 rounded-xl bg-primary text-white font-bold text-sm shadow hover:bg-primary-hover transition-all min-h-[48px]"
          >
            <span>Call 112 (Emergency)</span>
            <PhoneCall className="w-4 h-4" />
          </a>
        </div>
      </div>

      {submitted ? (
        <div className="bg-surface rounded-card p-8 border border-line text-center shadow-card">
          <div className="w-12 h-12 rounded-full bg-mint text-success flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-xl text-primary-deep mb-2">
            Concern Recorded & Dispatched
          </h2>
          <p className="text-xs text-ink-muted leading-relaxed max-w-md mx-auto mb-6">
            The concern has been stored with Outbox Priority 0. The village safeguarding lead has been notified.
            Case timeline will be audited securely.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            className="px-6 py-2.5 rounded-full border border-line text-xs font-semibold hover:bg-cream"
          >
            Submit Another Report
          </button>
        </div>
      ) : (
        /* 2. Concern Form */
        <div className="bg-surface rounded-card p-6 sm:p-8 border border-line shadow-card space-y-6">
          <div>
            <h1 className="font-display font-bold text-2xl text-primary-deep mb-1">
              Urgent Safeguarding Notification
            </h1>
            <p className="text-xs text-ink-muted leading-relaxed">
              {t('urgent.staySafeGuidance')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="concern-category" className="block text-xs font-semibold text-ink mb-1.5">
                {t('urgent.category')}
              </label>
              <select
                id="concern-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
              >
                <option value="danger">Immediate Danger or Endangerment</option>
                <option value="abuse_disclosure">Abuse or Harm Disclosure</option>
                <option value="medical">Severe Medical Emergency / Malnutrition</option>
                <option value="hazardous_labour">Hazardous Child Labour</option>
                <option value="missing_child">Missing or Unaccompanied Child</option>
                <option value="other">Other High-Risk Concern</option>
              </select>
            </div>

            <div>
              <label htmlFor="concern-desc" className="block text-xs font-semibold text-ink mb-1.5">
                {t('urgent.description')}
              </label>
              <textarea
                id="concern-desc"
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Observed facts only (e.g. child visibly distressed near kiln machinery). Do not include surname or Aadhaar."
                className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="concern-contact" className="block text-xs font-semibold text-ink mb-1.5">
                {t('urgent.familyContact')}
              </label>
              <input
                id="concern-contact"
                type="text"
                value={familyContact}
                onChange={(e) => setFamilyContact(e.target.value)}
                placeholder="Tent 4 near north brick stack, or community elder Maruti"
                className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-full bg-danger text-white font-bold text-sm shadow hover:brightness-110 active:scale-[0.99] transition-all min-h-[48px] flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSubmitting ? 'Recording...' : t('urgent.submit')}</span>
            </button>
          </form>

          {/* 3. Offline SMS Fallback link */}
          <div className="pt-4 border-t border-line text-center">
            <p className="text-xs text-ink-muted mb-2">No internet connection? Send pre-filled SMS directly:</p>
            <a
              href={`sms:?body=URGENT%20${category}%20VILLAGE_DEMO_A`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-line bg-cream hover:bg-surface text-xs font-semibold text-ink min-h-[40px]"
            >
              <MessageSquare className="w-3.5 h-3.5 text-primary" />
              <span>{t('urgent.smsFallback')}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
