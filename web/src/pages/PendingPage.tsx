import React from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Clock, ShieldCheck, LogOut } from 'lucide-react';

export const PendingPage: React.FC = () => {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-4 font-body">
      <div className="w-full max-w-md bg-surface rounded-card p-8 border border-line shadow-card text-center">
        <div className="w-16 h-16 rounded-full bg-peach text-accent-text flex items-center justify-center mx-auto mb-4">
          <Clock className="w-8 h-8" />
        </div>

        <h1 className="font-display font-bold text-2xl text-primary-deep mb-2">
          Application Pending Review
        </h1>

        <p className="text-ink text-sm leading-relaxed mb-6">
          Thank you for applying to be a VATSALYA community volunteer. To safeguard our children,
          your account is pending activation by your village coordinator.
        </p>

        <div className="bg-cream rounded-2xl p-4 border border-line text-left mb-6 text-xs text-ink-muted space-y-2">
          <div className="font-semibold text-primary flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-success" />
            <span>Activation Prerequisites</span>
          </div>
          <div>1. Verification of identity and village residency</div>
          <div>2. Signing the Volunteer Code of Conduct</div>
          <div>3. In-person Child Safeguarding Orientation session</div>
        </div>

        <button
          onClick={handleSignOut}
          className="w-full py-3 rounded-full border border-line text-ink font-semibold hover:bg-cream transition-colors flex items-center justify-center gap-2 min-h-[48px]"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
