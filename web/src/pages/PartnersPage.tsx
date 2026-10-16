import React from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { ArrowLeft, Clock } from 'lucide-react';

export const PartnersPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="container mx-auto max-w-2xl px-4 py-16 flex-1 flex flex-col items-center text-center justify-center">
        <div className="w-16 h-16 rounded-full bg-peach flex items-center justify-center text-accent-text mb-4">
          <Clock className="w-8 h-8" />
        </div>
        <div className="inline-block px-3 py-1 rounded-full bg-peach text-accent-text text-xs font-bold uppercase tracking-wider mb-3">
          Roadmap Item • Planned
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary-deep mb-3">
          Partner & District Administration Portal
        </h1>
        <p className="text-ink-muted text-base max-w-lg mb-8 leading-relaxed">
          This module is part of the expanded roadmap for multi-taluka cross-migration tracking,
          partner NGO federations, and district-level aggregations. It is currently not enabled in VATSALYA Lite.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white font-semibold hover:bg-primary-hover transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Homepage</span>
        </Link>
      </main>
    </div>
  );
};
