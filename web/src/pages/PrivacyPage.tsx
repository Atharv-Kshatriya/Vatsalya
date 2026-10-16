import React from 'react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { ShieldCheck, Lock, UserCheck, Trash2 } from 'lucide-react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="container mx-auto max-w-3xl px-4 py-12 flex-1">
        <div className="bg-surface rounded-card p-8 border border-line shadow-card">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mint text-primary text-xs font-bold uppercase mb-4">
            <ShieldCheck className="w-4 h-4" />
            <span>Digital Personal Data Protection (DPDP) Plain Language Policy</span>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary-deep mb-4">
            Privacy & Data Minimization
          </h1>

          <p className="text-ink leading-relaxed mb-6">
            VATSALYA is strictly engineered around children’s privacy. We do not gather or store any
            data beyond the minimum necessary for daily educational support.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="p-4 rounded-2xl bg-cream border border-line">
              <Lock className="w-5 h-5 text-primary mb-2" />
              <h2 className="font-semibold text-base text-primary mb-1">What We Never Collect</h2>
              <p className="text-xs text-ink-muted leading-relaxed">
                No Aadhaar, no biometric IDs, no caste, no religion, no GPS location tracking, no
                child photographs, and no child phone numbers.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-cream border border-line">
              <UserCheck className="w-5 h-5 text-primary mb-2" />
              <h2 className="font-semibold text-base text-primary mb-1">What We Keep</h2>
              <p className="text-xs text-ink-muted leading-relaxed">
                First name or nickname only, approximate birth year, home language, assigned group,
                and educational milestone progress.
              </p>
            </div>
          </div>

          <div className="border-t border-line pt-6">
            <h2 className="font-display font-semibold text-xl text-primary mb-3 flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-danger" />
              Right to Withdraw Consent
            </h2>
            <p className="text-sm text-ink leading-relaxed">
              Parents or guardians may withdraw consent at any time. When consent is withdrawn,
              all personal identifying fields are immediately overwritten, child records are
              deactivated, and cached local entries are wiped.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
