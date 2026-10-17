import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../features/auth/AuthContext';
import { DEMO_VOLUNTEERS } from '../lib/demoData';
import { Globe, Lock, Clock, LogOut, ShieldCheck, Award, User, Shield, ChevronRight } from 'lucide-react';

export const MorePage: React.FC = () => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const toggleLanguage = () => {
    const cycle: Record<string, string> = { en: 'mr', mr: 'hi', hi: 'en' };
    const next = cycle[i18n.language] || 'en';
    i18n.changeLanguage(next);
  };

  const getLanguageName = () => {
    if (i18n.language === 'mr') return 'मराठी (MR)';
    if (i18n.language === 'hi') return 'हिंदी (HI)';
    return 'English (EN)';
  };

  // Find volunteer data
  const volunteerData = DEMO_VOLUNTEERS.find((v) => v.id === profile?.id);
  const sessionsHeld = volunteerData?.sessions_held || 18;
  const hoursTotal = (sessionsHeld * 60) / 60;

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      {/* Profile card */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-full bg-mint border-2 border-primary/20 flex items-center justify-center">
            <User className="w-7 h-7 text-primary" />
          </div>
          <div>
            <div className="font-display font-bold text-xl text-primary-deep">
              {profile?.full_name || 'Savitri Gaikwad'}
            </div>
            <div className="text-xs text-ink-muted capitalize">
              {profile?.role || 'Volunteer'} • {profile?.status === 'active' ? '✓ Active' : profile?.status}
            </div>
            <div className="text-xs text-ink-muted">Wangad Village</div>
          </div>
        </div>
        {profile?.safeguarding_lead && (
          <div className="flex items-center gap-2 text-xs font-semibold text-danger bg-danger/10 border border-danger/20 px-3 py-1.5 rounded-xl">
            <Shield className="w-3.5 h-3.5" />
            Designated Safeguarding Lead
          </div>
        )}
      </div>

      {/* Volunteer Hours Summary */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold text-primary uppercase tracking-wide flex items-center gap-1.5 mb-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Community Teaching Service</span>
          </div>
          <div className="text-3xl font-display font-bold text-ink">
            {hoursTotal} <span className="text-sm font-normal text-ink-muted">Hours</span>
          </div>
          <div className="text-xs text-ink-muted mt-1">
            {sessionsHeld} completed sessions in Wangad Village
          </div>
        </div>
        <div className="w-12 h-12 rounded-full bg-mint text-primary flex items-center justify-center">
          <ShieldCheck className="w-6 h-6" />
        </div>
      </div>

      {/* Settings list */}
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
          <span className="font-semibold text-primary">{getLanguageName()}</span>
        </button>

        {/* Volunteer Service Credential */}
        <Link
          to="/verify/cert/VAT-7F92A1"
          className="w-full py-4 flex items-center justify-between hover:text-primary transition-colors text-left"
        >
          <span className="flex items-center gap-3">
            <Award className="w-5 h-5 text-accent-text" />
            <div>
              <div className="font-semibold text-ink">Volunteer Service Credential</div>
              <div className="text-xs text-ink-muted">View & print official tamper-evident certificate</div>
            </div>
          </span>
          <span className="text-xs text-primary font-bold px-2.5 py-1 bg-mint rounded-full">VAT-7F92A1</span>
        </Link>

        {/* Learning Passport (for children) */}
        <Link
          to="/app/children"
          className="w-full py-4 flex items-center justify-between hover:text-primary transition-colors text-left"
        >
          <span className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-ink-muted" />
            <div>
              <div className="font-semibold text-ink">Children's Learning Passports</div>
              <div className="text-xs text-ink-muted">View and print passport QR for any child in your group</div>
            </div>
          </span>
          <ChevronRight className="w-4 h-4 text-ink-muted" />
        </Link>

        {/* Device PIN */}
        <div className="py-4 flex items-center justify-between">
          <span className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-ink-muted" />
            <span>Device Security PIN</span>
          </span>
          <span className="text-xs text-success font-semibold px-2.5 py-1 bg-mint rounded-full">Configured</span>
        </div>

        {/* Admin panel shortcut (admin only) */}
        {profile?.role === 'admin' && (
          <Link
            to="/admin"
            className="w-full py-4 flex items-center justify-between hover:text-danger transition-colors text-left"
          >
            <span className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-danger" />
              <div>
                <div className="font-semibold text-danger">Admin Panel</div>
                <div className="text-xs text-ink-muted">Manage users, villages, and system settings</div>
              </div>
            </span>
            <ChevronRight className="w-4 h-4 text-danger" />
          </Link>
        )}

        {/* Sign Out */}
        <button
          onClick={handleSignOut}
          className="w-full py-4 flex items-center gap-3 text-danger font-semibold hover:bg-danger/10 px-2 rounded-xl transition-colors text-left"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out of Device</span>
        </button>
      </div>

      <p className="text-[11px] text-ink-muted text-center pb-2">
        VATSALYA v1.0.0 — Demo Environment<br />
        All local data is encrypted with WebCrypto AES-GCM.
      </p>
    </div>
  );
};
