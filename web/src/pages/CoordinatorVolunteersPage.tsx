import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../features/auth/AuthContext';
import { DEMO_VOLUNTEERS } from '../lib/demoData';
import { ShieldCheck, UserCheck, CheckCircle2, AlertCircle, Clock, User, Award } from 'lucide-react';

interface VolunteerState {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  conduct_signed: boolean;
  orientation_done: boolean;
  village_name: string;
  status: 'pending' | 'active';
  sessions_held: number;
  created_at: string;
}

export const CoordinatorVolunteersPage: React.FC = () => {
  useAuth();

  const [volunteers, setVolunteers] = useState<VolunteerState[]>(
    DEMO_VOLUNTEERS.map((v) => ({
      id: v.id,
      full_name: v.full_name,
      email: v.email,
      phone: v.phone,
      conduct_signed: !!v.conduct_signed_at,
      orientation_done: !!v.orientation_done_at,
      village_name: v.village_name,
      status: v.status === 'pending' ? 'pending' : 'active',
      sessions_held: v.sessions_held,
      created_at: v.created_at,
    }))
  );

  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [activating, setActivating] = useState<string | null>(null);

  const handleToggleConduct = (id: string) => {
    setVolunteers((prev) =>
      prev.map((v) => (v.id === id ? { ...v, conduct_signed: !v.conduct_signed } : v))
    );
    setMsg(null);
  };

  const handleToggleOrientation = (id: string) => {
    setVolunteers((prev) =>
      prev.map((v) => (v.id === id ? { ...v, orientation_done: !v.orientation_done } : v))
    );
    setMsg(null);
  };

  const handleActivate = async (vol: VolunteerState) => {
    setMsg(null);
    // Enforce both vetting checks per Section 2, Rule #7 & DB trigger
    if (!vol.conduct_signed || !vol.orientation_done) {
      setMsg({
        type: 'error',
        text: 'Volunteer cannot be activated before code of conduct AND safeguarding orientation are both recorded.',
      });
      return;
    }

    setActivating(vol.id);
    try {
      const now = new Date().toISOString();
      await supabase
        .from('profiles')
        .update({
          status: 'active',
          conduct_signed_at: now,
          orientation_done_at: now,
        })
        .eq('id', vol.id);

      await supabase.from('volunteer_villages').upsert({
        profile_id: vol.id,
        village_id: '11111111-1111-1111-1111-111111111111',
      });
    } catch {
      // Offline / demo mode — fall through
    }

    setVolunteers((prev) =>
      prev.map((v) => (v.id === vol.id ? { ...v, status: 'active' } : v))
    );
    setMsg({
      type: 'success',
      text: `✓ ${vol.full_name} has been vetted and activated. They can now sign in to their volunteer session.`,
    });
    setActivating(null);
  };

  const pending = volunteers.filter((v) => v.status === 'pending');
  const active = volunteers.filter((v) => v.status === 'active');

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
          Volunteer Vetting & Approvals
        </h1>
        <p className="text-xs text-ink-muted">
          Under VATSALYA safeguarding rules, a volunteer can only be activated after in-person orientation and code of conduct signing. Both must be recorded before the Activate button is enabled.
        </p>
      </div>

      {msg && (
        <div
          role="alert"
          className={`p-4 rounded-xl flex items-center gap-2.5 text-xs font-semibold ${
            msg.type === 'error'
              ? 'bg-danger/10 border border-danger/30 text-danger'
              : 'bg-mint border border-primary/20 text-primary'
          }`}
        >
          {msg.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* ── Pending Applications ────────────────────────────────────────────── */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
        <h2 className="font-display font-semibold text-lg text-primary flex items-center gap-2">
          <Clock className="w-5 h-5 text-accent-text" />
          <span>Pending Applications ({pending.length})</span>
        </h2>

        {pending.length === 0 ? (
          <div className="p-4 rounded-xl bg-mint/30 text-xs text-success font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> No pending applications. All volunteers are active.
          </div>
        ) : (
          pending.map((vol) => (
            <div
              key={vol.id}
              className="p-5 rounded-2xl bg-cream/50 border border-line flex flex-col md:flex-row md:items-start justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="font-bold text-base text-ink flex flex-wrap items-center gap-2">
                  <span>{vol.full_name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-peach text-accent-text">PENDING</span>
                </div>
                <div className="text-xs text-ink-muted">
                  {vol.email}{vol.phone && ` • ${vol.phone}`} • {vol.village_name} • Applied {new Date(vol.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </div>

                {/* Vetting checkboxes */}
                <div className="pt-1 flex flex-col sm:flex-row gap-3 text-xs text-ink">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={vol.conduct_signed}
                      onChange={() => handleToggleConduct(vol.id)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                    />
                    <span className={vol.conduct_signed ? 'text-success font-semibold' : ''}>
                      Code of Conduct Signed
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={vol.orientation_done}
                      onChange={() => handleToggleOrientation(vol.id)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                    />
                    <span className={vol.orientation_done ? 'text-success font-semibold' : ''}>
                      Safeguarding Orientation Done
                    </span>
                  </label>
                </div>

                {(!vol.conduct_signed || !vol.orientation_done) && (
                  <p className="text-[11px] text-danger font-semibold">
                    ⚠ Both checks required before activation — this is a safeguarding rule, not a technical limitation.
                  </p>
                )}
              </div>

              <button
                onClick={() => handleActivate(vol)}
                disabled={activating === vol.id || !vol.conduct_signed || !vol.orientation_done}
                className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover disabled:bg-line disabled:text-ink-muted text-white font-semibold text-xs shadow-sm transition-all min-h-[44px] flex items-center justify-center gap-1.5 self-start"
              >
                {activating === vol.id ? (
                  <span>Activating…</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify & Activate</span>
                  </>
                )}
              </button>
            </div>
          ))
        )}
      </div>

      {/* ── Active Volunteers ────────────────────────────────────────────────── */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-3">
        <h2 className="font-display font-semibold text-lg text-primary flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-success" />
          <span>Active Volunteers ({active.length})</span>
        </h2>
        {active.map((vol) => (
          <div key={vol.id} className="flex items-center justify-between py-3 border-b border-line last:border-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-mint flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
              <div>
                <div className="font-semibold text-sm text-ink">{vol.full_name}</div>
                <div className="text-xs text-ink-muted">{vol.email} • {vol.sessions_held} sessions held this month</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-mint text-success font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Active
              </span>
              <span className="hidden sm:flex items-center gap-1 text-xs text-ink-muted">
                <Award className="w-3.5 h-3.5 text-accent-text" />
                Vetted
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
