import React from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="container mx-auto max-w-4xl px-4 py-12 flex-1 space-y-12">
        {/* Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-primary text-xs font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>The VATSALYA Field Model</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary-deep tracking-tight">
            How VATSALYA Works in the Field
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            A resilient, 4-step loop engineered specifically for seasonal agricultural migration corridors where
            connectivity is intermittent and children move between settlements.
          </p>
        </div>

        {/* 4 Steps Section */}
        <div className="space-y-8">
          {/* STEP 1: Apply and Vet (Features volunteer-teaching small rounded card crop) */}
          <div className="bg-surface rounded-card p-6 sm:p-8 border border-line shadow-card grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-3">
              <div className="inline-block px-3 py-1 rounded-full bg-mint text-primary text-xs font-bold uppercase tracking-wider">
                Step 1
              </div>
              <h2 className="font-display font-bold text-xl text-primary-deep">
                Apply & Safeguarding Vetting
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed">
                Volunteers sign up and complete two mandatory prerequisites before being activated by a coordinator:
                signing the Child Safeguarding Code of Conduct and finishing field orientation. No unvetted account can
                access child profiles.
              </p>
              <div className="pt-2">
                <Link
                  to="/apply"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  <span>Apply as Volunteer</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Step 1 Creative Image Showcase */}
            <div className="md:col-span-5 flex flex-col">
              <div className="relative rounded-[22px] overflow-hidden border border-line shadow-card bg-surface p-2">
                <picture className="w-full">
                  <source
                    srcSet="/images/volunteer-teaching-1280.webp 1280w, /images/volunteer-teaching-640.webp 640w"
                    sizes="(min-width: 768px) 320px, 90vw"
                  />
                  <img
                    src="/images/volunteer-teaching-640.webp"
                    width={640}
                    height={360}
                    alt="A volunteer teaching a group of children sitting on a mat outdoors"
                    loading="lazy"
                    className="w-full rounded-[16px] object-cover aspect-[16/10]"
                  />
                </picture>
              </div>
            </div>
          </div>

          {/* STEP 2: Consent-First Child Enrolment */}
          <div className="bg-surface rounded-card p-6 sm:p-8 border border-line shadow-card space-y-3">
            <div className="inline-block px-3 py-1 rounded-full bg-peach text-accent-text text-xs font-bold uppercase tracking-wider">
              Step 2
            </div>
            <h2 className="font-display font-bold text-xl text-primary-deep">
              Consent-First Child Enrolment & Baseline Check
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Before recording any child, the volunteer captures explicit guardian consent (spoken, signed, or
              witnessed thumbprint). The database trigger rejects any child row without valid non-withdrawn consent.
              Only minimum data is stored: first name or alias, birth year, home language. Zero Aadhaar, caste, or
              photographs are ever collected. A 2-minute baseline assesses initial Reading and Maths level.
            </p>
          </div>

          {/* STEP 3: Ready-to-Teach Daily Plan */}
          <div className="bg-surface rounded-card p-6 sm:p-8 border border-line shadow-card space-y-3">
            <div className="inline-block px-3 py-1 rounded-full bg-mint text-primary text-xs font-bold uppercase tracking-wider">
              Step 3
            </div>
            <h2 className="font-display font-bold text-xl text-primary-deep">
              60-Minute Daily Offline Teaching Plan
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              The volunteer arrives with today's structured lesson plan pre-cached on their mobile device. The session
              follows five proven blocks: Warmup (5 min), Review (10 min), Core Skill (25 min), Guided Practice (15
              min), and Wrapup (5 min). Every instruction has clear "Say" and "Do" steps with slate and stone materials.
            </p>
          </div>

          {/* STEP 4: 30-Second Log & Learning Passport */}
          <div className="bg-surface rounded-card p-6 sm:p-8 border border-line shadow-card space-y-3">
            <div className="inline-block px-3 py-1 rounded-full bg-peach text-accent-text text-xs font-bold uppercase tracking-wider">
              Step 4
            </div>
            <h2 className="font-display font-bold text-xl text-primary-deep">
              30-Second Log, Auto-Planning & Learning Passport
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              At the end of the session, the volunteer marks attendance and taps 3-tap progress ("Needs help",
              "Practising", "Got it") in 30 seconds. This log feeds the rule-based planner for tomorrow. If the family
              migrates, the child carries a printed Learning Passport with an anonymous QR case code, allowing the next
              village volunteer to resume their exact learning step.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center pt-4">
          <Link
            to="/apply"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow transition-all min-h-[48px]"
          >
            <span>Get Started as a Volunteer</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-line py-8 px-4 text-xs text-ink-muted text-center">
        <p>© {new Date().getFullYear()} VATSALYA Platform. Built for community-led child welfare in Maharashtra.</p>
      </footer>
    </div>
  );
};
