import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { UserPlus, AlertCircle, ShieldCheck } from 'lucide-react';

export const ApplyPage: React.FC = () => {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone,
          },
        },
      });

      if (error || !data.user) {
        setErrorMsg(error?.message || 'Application failed. Please verify your details.');
        setLoading(false);
        return;
      }

      navigate('/pending');
    } catch {
      setErrorMsg('An unexpected error occurred during submission.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center max-w-4xl w-full">
          {/* Creative Volunteer Showcase Card (Hidden under 768px) */}
          <div className="hidden md:flex flex-col space-y-4">
            <div className="relative rounded-[28px] overflow-hidden border border-line shadow-card bg-surface p-2.5">
              <picture className="w-full">
                <source
                  srcSet="/images/volunteer-teaching-1280.webp 1280w, /images/volunteer-teaching-640.webp 640w"
                  sizes="(min-width: 1024px) 450px, 380px"
                />
                <img
                  src="/images/volunteer-teaching-1280.webp"
                  width={1280}
                  height={720}
                  alt="A volunteer teaching a group of children sitting on a mat outdoors"
                  loading="lazy"
                  className="w-full rounded-[22px] object-cover aspect-[4/3]"
                />
              </picture>
              <div className="p-4 space-y-1.5">
                <p className="font-display font-bold text-sm text-primary-deep">
                  Empowering 450+ Volunteers Across Maharashtra
                </p>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Your commitment helps migrant children preserve continuity in foundational literacy and numeracy.
                </p>
              </div>
            </div>
          </div>

          <div className="w-full bg-surface rounded-card p-8 border border-line shadow-card">
            <div className="text-center mb-6">
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
                Join as a Community Volunteer
              </h1>
              <p className="text-xs text-ink-muted mt-1">
                Help children in your community continue learning with structured, joyful daily sessions.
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

          <form onSubmit={handleApply} className="space-y-4">
            <div>
              <label htmlFor="apply-name" className="block text-xs font-semibold text-ink mb-1.5">
                Full Name
              </label>
              <input
                id="apply-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ramesh Jadhav"
                className="w-full px-4 py-3 rounded-input border border-line bg-cream/40 focus:bg-surface focus:border-primary text-sm min-h-[48px]"
              />
            </div>

            <div>
              <label htmlFor="apply-phone" className="block text-xs font-semibold text-ink mb-1.5">
                Phone Number
              </label>
              <input
                id="apply-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full px-4 py-3 rounded-input border border-line bg-cream/40 focus:bg-surface focus:border-primary text-sm min-h-[48px]"
              />
            </div>

            <div>
              <label htmlFor="apply-email" className="block text-xs font-semibold text-ink mb-1.5">
                Email Address
              </label>
              <input
                id="apply-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ramesh@example.org"
                className="w-full px-4 py-3 rounded-input border border-line bg-cream/40 focus:bg-surface focus:border-primary text-sm min-h-[48px]"
              />
            </div>

            <div>
              <label htmlFor="apply-pass" className="block text-xs font-semibold text-ink mb-1.5">
                Create Password (Min 6 Characters)
              </label>
              <input
                id="apply-pass"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-input border border-line bg-cream/40 focus:bg-surface focus:border-primary text-sm min-h-[48px]"
              />
            </div>

            <div className="bg-mint/60 p-3 rounded-xl border border-primary/20 text-xs text-primary flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                By applying, you agree to undergo safeguarding orientation and abide by the Volunteer Code of Conduct.
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              <span>{loading ? 'Submitting Application...' : 'Submit Application'}</span>
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-line text-center text-xs text-ink-muted">
            <span>Already registered? </span>
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Sign In here
            </Link>
          </div>
        </div>
        </div>
      </main>
    </div>
  );
};
