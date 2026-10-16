import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { LogIn, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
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
      if (profile.role === 'coordinator' || profile.role === 'admin') {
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

      <main className="flex-1 flex items-center justify-center px-4 py-12">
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
                placeholder="name@example.org"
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

          <div className="mt-6 pt-6 border-t border-line text-center text-xs text-ink-muted">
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
