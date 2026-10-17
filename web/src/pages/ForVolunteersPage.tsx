import React from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { BookOpen, ShieldCheck, Sparkles, ArrowRight, Clock, Award } from 'lucide-react';

export const ForVolunteersPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1">
        {/* Volunteer Hero Section */}
        <section className="py-12 md:py-20 px-4 bg-gradient-to-b from-cream via-peach/30 to-cream">
          <div className="container mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-mint text-primary text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Frontline Field Volunteers</span>
              </div>

              <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-primary-deep tracking-tight leading-tight">
                Teach Migrant Children <br />
                <span className="text-accent-text font-bold">Where They Live & Learn</span>
              </h1>

              <p className="text-base sm:text-lg text-ink leading-relaxed max-w-xl">
                As a VATSALYA community volunteer, you bring structured 60-minute daily learning sessions to seasonal
                agricultural settlements, brick kilns, and sugar camps. Never wonder what to teach: your offline lesson
                plan is ready before you arrive.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/apply"
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow-raised hover:scale-[1.02] transition-all min-h-[48px]"
                >
                  <span>Apply to Volunteer</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-line bg-surface hover:bg-cream text-ink font-semibold text-sm transition-colors min-h-[48px]"
                >
                  <span>How It Works</span>
                </Link>
              </div>

              <div className="flex items-center gap-6 pt-2 text-xs font-semibold text-ink-muted">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-success" />
                  Code of Conduct & Safeguarding Vetted
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary" />
                  Flexible 1-2 Hours/Day
                </span>
              </div>
            </div>

            {/* Right: Volunteer Teaching Creative Showcase */}
            <div className="lg:col-span-5 relative group">
              <div className="relative rounded-[28px] overflow-hidden border border-line/80 shadow-card bg-surface p-2">
                <picture className="w-full">
                  <source
                    srcSet="/images/volunteer-teaching-1280.webp 1280w, /images/volunteer-teaching-640.webp 640w"
                    sizes="(min-width: 1024px) 50vw, 90vw"
                  />
                  <img
                    src="/images/volunteer-teaching-1280.webp"
                    width={1280}
                    height={720}
                    alt="A volunteer teaching a group of children sitting on a mat outdoors"
                    loading="lazy"
                    className="w-full rounded-[22px] object-cover aspect-[16/10] group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </picture>

                {/* Floating Creative Accent Badge */}
                <div className="absolute bottom-5 left-5 right-5 p-3.5 rounded-2xl bg-white/90 backdrop-blur-md border border-white/60 shadow-md flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-mint text-primary flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-primary-deep">Community Learning Pods</p>
                    <p className="text-[11px] text-ink-muted">Active volunteer-led pods across Beed & Jalna</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Pillars of Volunteer Experience */}
        <section className="py-16 px-4 container mx-auto max-w-5xl space-y-12">
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
              A Structured, Supportive Volunteer Journey
            </h2>
            <p className="text-xs text-ink-muted">
              Built specifically for rural, offline, and seasonal field conditions in Maharashtra.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-mint text-primary flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-primary-deep">Ready-to-Teach Plans</h3>
              <p className="text-xs text-ink-muted leading-relaxed">
                Step-by-step guidance in Marathi with precise scripts ("Say" and "Do") and local materials like stones
                and slates.
              </p>
            </div>

            <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-peach text-accent-text flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-primary-deep">30-Second Quick Log</h3>
              <p className="text-xs text-ink-muted leading-relaxed">
                Tap attendance and rate 3-tap skill progress ("Needs help", "Practising", "Got it"). Tomorrow's plan
                generates automatically.
              </p>
            </div>

            <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-mint text-primary flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-primary-deep">Verifiable Credential</h3>
              <p className="text-xs text-ink-muted leading-relaxed">
                Every logged teaching hour is authenticated by cluster coordinators, generating a tamper-evident
                digital service certificate.
              </p>
            </div>
          </div>

          {/* CTA Banner */}
          <div className="p-8 rounded-card bg-surface border-2 border-primary/20 shadow-card text-center space-y-4 max-w-2xl mx-auto">
            <h3 className="font-display font-bold text-xl text-primary-deep">
              Ready to Make a Difference in Maharashtra?
            </h3>
            <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
              Join dozens of active volunteers in Ahmednagar, Nashik, and Beed ensuring seasonal migrant children never
              fall behind.
            </p>
            <div className="pt-2">
              <Link
                to="/apply"
                className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow transition-all min-h-[44px]"
              >
                <span>Submit Volunteer Application</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-line py-8 px-4 text-xs text-ink-muted text-center">
        <p>© {new Date().getFullYear()} VATSALYA Platform. Built for community-led child welfare in Maharashtra.</p>
      </footer>
    </div>
  );
};
