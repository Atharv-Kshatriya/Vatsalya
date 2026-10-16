import React from 'react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { PhoneCall, ShieldAlert, CheckCircle2 } from 'lucide-react';

export const SafetyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="container mx-auto max-w-3xl px-4 py-12 flex-1">
        <div className="bg-surface rounded-card p-8 border border-line shadow-card">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-danger/10 text-danger text-xs font-bold uppercase mb-4">
            <ShieldAlert className="w-4 h-4" />
            <span>Immediate Emergency Child Protection</span>
          </div>

          <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary-deep mb-4">
            Reporting a Child Safety Concern
          </h1>

          <p className="text-ink leading-relaxed mb-8">
            The safety and well-being of every child is non-negotiable. If you suspect or witness
            child abuse, endangerment, hazardous labour, or abandonment, immediately use the dedicated
            emergency helplines below.
          </p>

          {/* Emergency Call Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <a
              href="tel:1098"
              className="flex items-center justify-between p-5 rounded-2xl bg-danger text-white hover:brightness-110 transition-all shadow-md focus-visible:ring-4 focus-visible:ring-danger/40 min-h-[64px]"
            >
              <div>
                <div className="font-bold text-lg">Call 1098</div>
                <div className="text-xs text-white/90">Childline India (24/7 Toll Free)</div>
              </div>
              <PhoneCall className="w-6 h-6 animate-pulse" />
            </a>

            <a
              href="tel:112"
              className="flex items-center justify-between p-5 rounded-2xl bg-primary text-white hover:bg-primary-hover transition-all shadow-md focus-visible:ring-4 focus-visible:ring-primary/40 min-h-[64px]"
            >
              <div>
                <div className="font-bold text-lg">Call 112</div>
                <div className="text-xs text-white/90">National Emergency Services</div>
              </div>
              <PhoneCall className="w-6 h-6" />
            </a>
          </div>

          <div className="border-t border-line pt-6">
            <h2 className="font-display font-semibold text-xl text-primary mb-3">
              Safeguarding Rules for Volunteers
            </h2>
            <ul className="space-y-3 text-sm text-ink leading-normal">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span>Always hold sessions in open, publicly visible places with community members present.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span>Never promise secrecy to a child disclosing danger or harm.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span>Do not interrogate the child; document observed facts calmly.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span>Every registered volunteer has a direct Urgent Concern submission tool in the app.</span>
              </li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};
