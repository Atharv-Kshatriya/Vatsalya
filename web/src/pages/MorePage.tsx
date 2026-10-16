import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import { Globe, Lock, Clock, LogOut, ShieldCheck } from 'lucide-react';

export const MorePage: React.FC = () => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const toggleLanguage = () => {
    const next = i18n.language === 'mr' ? 'en' : 'mr';
    i18n.changeLanguage(next);
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div>
        <h1 className="font-display font-bold text-2xl text-primary-deep">
          Settings & Profile
        </h1>
        <p className="text-xs text-ink-muted">Volunteer device configurations and volunteer activity records</p>
      </div>

      {/* Volunteer Hours Summary Card */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold text-primary uppercase tracking-wide flex items-center gap-1.5 mb-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Community Teaching Service</span>
          </div>
          <div className="text-3xl font-display font-bold text-ink">18.5 <span className="text-sm font-normal text-ink-muted">Hours</span></div>
          <div className="text-xs text-ink-muted mt-1">12 completed sessions in Demo Village A</div>
        </div>
        <div className="w-12 h-12 rounded-full bg-mint text-primary flex items-center justify-center">
          <ShieldCheck className="w-6 h-6" />
        </div>
      </div>

      <div className="bg-surface rounded-card p-4 border border-line divide-y divide-line text-sm">
        {/* Language switch */}
        <button
          onClick={toggleLanguage}
          className="w-full py-4 flex items-center justify-between hover:text-primary transition-colors text-left"
        >
          <span className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-primary" />
            <span>App Language</span>
          </span>
          <span className="font-semibold text-primary">{i18n.language === 'mr' ? 'मराठी' : 'English'}</span>
        </button>

        {/* Device PIN */}
        <div className="py-4 flex items-center justify-between">
          <span className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-ink-muted" />
            <span>Device Security PIN</span>
          </span>
          <span className="text-xs text-success font-semibold px-2.5 py-1 bg-mint rounded-full">Configured</span>
        </div>

        {/* Sign Out */}
        <button
          onClick={handleSignOut}
          className="w-full py-4 flex items-center gap-3 text-danger font-semibold hover:bg-danger/10 px-2 rounded-xl transition-colors text-left"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out of Device</span>
        </button>
      </div>
    </div>
  );
};
