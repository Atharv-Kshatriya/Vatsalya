import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginAsDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        setErrorMsg('Email or password is incorrect.');
        setLoading(false);
        return;
      }

      // Query profile
      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileErr || !profile) {
        setErrorMsg('Unable to load profile. Please contact your coordinator.');
        setLoading(false);
        return;
      }

      if (profile.status === 'disabled') {
        setErrorMsg('This account has been disabled.');
        await supabase.auth.signOut();
        setLoading(false);
        return;
      }

      if (profile.status === 'pending') {
        navigate('/pending');
        return;
      }

      // Route based on role
      if (profile.role === 'admin') {
        navigate('/admin');
      } else if (profile.role === 'coordinator') {
        navigate('/coord');
      } else {
        navigate('/app');
      }
    } catch {
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        {/* Full Lockup Logo above card with clear space */}
        <div className="flex justify-center mb-6">
          <img
            src="/images/logo-lockup-512.png"
            alt="VATSALYA"
            width={180}
            height={260}
            className="w-[180px] h-auto object-contain"
          />
        </div>

        <div className="w-full max-w-md bg-surface rounded-card p-8 border border-line shadow-card">
          <div className="text-center mb-6">
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
              Staff & Volunteer Sign In
            </h1>
            <p className="text-xs text-ink-muted mt-1">
              Enter your registered credentials to access your session.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-6 p-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-xs font-semibold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-ink mb-1.5">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="volunteer1@demo.example"
                className="w-full px-4 py-3 rounded-input border border-line bg-cream/40 focus:bg-surface focus:border-primary text-sm min-h-[48px]"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-ink mb-1.5">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-input border border-line bg-cream/40 focus:bg-surface focus:border-primary text-sm min-h-[48px]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          {/* 1-Click Demo Quick Sign-in for Evaluators */}
          <div className="mt-6 pt-5 border-t border-line space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-ink uppercase tracking-wider text-[11px]">
                Instant Demo Access
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-peach text-accent-text font-bold">
                DEMO MODE
              </span>
            </div>

            <p className="text-[11px] text-ink-muted leading-relaxed">
              Explore VATSALYA immediately using one of the pre-configured synthetic demo roles:
            </p>

            <div className="grid grid-cols-1 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  loginAsDemo('volunteer');
                  navigate('/app');
                }}
                className="w-full py-2.5 px-3 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary-deep text-xs font-bold flex items-center justify-between transition-colors min-h-[44px]"
              >
                <span>Volunteer (Savitri) • Daily Plan & Teach</span>
                <span className="text-[10px] font-mono text-primary font-semibold">volunteer1@demo.example</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  loginAsDemo('coordinator');
                  navigate('/coord');
                }}
                className="w-full py-2.5 px-3 rounded-xl border border-primary/20 bg-mint/40 hover:bg-mint text-primary-deep text-xs font-bold flex items-center justify-between transition-colors min-h-[44px]"
              >
                <span>Coordinator (Deepa) • Safeguarding Lead</span>
                <span className="text-[10px] font-mono text-primary font-semibold">coordinator@demo.example</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  loginAsDemo('pending');
                  navigate('/pending');
                }}
                className="w-full py-2.5 px-3 rounded-xl border border-line bg-cream hover:bg-surface text-ink text-xs font-semibold flex items-center justify-between transition-colors min-h-[44px]"
              >
                <span>Pending Volunteer (Ramesh) • Pending State</span>
                <span className="text-[10px] font-mono text-ink-muted">pending@demo.example</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  loginAsDemo('admin');
                  navigate('/admin');
                }}
                className="w-full py-2.5 px-3 rounded-xl border border-danger/20 bg-danger/5 hover:bg-danger/10 text-danger text-xs font-bold flex items-center justify-between transition-colors min-h-[44px]"
              >
                <span>Admin (Anand) • System Admin Panel</span>
                <span className="text-[10px] font-mono text-danger font-semibold">admin@demo.example</span>
              </button>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-line text-center text-xs text-ink-muted">
            <span>Want to teach in your village? </span>
            <Link to="/apply" className="font-semibold text-primary hover:underline">
              Apply as Volunteer
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};
