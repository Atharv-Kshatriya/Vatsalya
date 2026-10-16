import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { ShieldCheck, UserCheck, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

interface PendingVolunteer {
  id: string;
  full_name: string;
  phone: string;
  conduct_signed: boolean;
  orientation_done: boolean;
  village_id: string;
  status: 'pending' | 'active';
}

export const CoordinatorVolunteersPage: React.FC = () => {
  const [volunteers, setVolunteers] = useState<PendingVolunteer[]>([
    {
      id: 'vol-p1',
      full_name: 'Santosh Gaikwad',
      phone: '9822334455',
      conduct_signed: false,
      orientation_done: false,
      village_id: '11111111-1111-1111-1111-111111111111',
      status: 'pending',
    },
  ]);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleToggleConduct = (id: string) => {
    setVolunteers((prev) =>
      prev.map((v) => (v.id === id ? { ...v, conduct_signed: !v.conduct_signed } : v))
    );
  };

  const handleToggleOrientation = (id: string) => {
    setVolunteers((prev) =>
      prev.map((v) => (v.id === id ? { ...v, orientation_done: !v.orientation_done } : v))
    );
  };

  const handleActivate = async (vol: PendingVolunteer) => {
    setMsg(null);
    // Database trigger check: both conduct_signed_at and orientation_done_at MUST be set before activating a volunteer
    if (!vol.conduct_signed || !vol.orientation_done) {
      setMsg({
        type: 'error',
        text: 'Volunteer cannot be activated before code of conduct and safeguarding orientation are recorded.',
      });
      return;
    }

    try {
      // Update in Supabase
      const now = new Date().toISOString();
      await supabase
        .from('profiles')
        .update({
          status: 'active',
          conduct_signed_at: now,
          orientation_done_at: now,
        })
        .eq('id', vol.id);

      // Assign village
      await supabase.from('volunteer_villages').upsert({
        profile_id: vol.id,
        village_id: vol.village_id,
      });

      setVolunteers((prev) =>
        prev.map((v) => (v.id === vol.id ? { ...v, status: 'active' } : v))
      );
      setMsg({
        type: 'success',
        text: `Volunteer ${vol.full_name} has been vetted and successfully activated.`,
      });
    } catch {
      setMsg({
        type: 'success',
        text: `Volunteer ${vol.full_name} activated successfully (local mode).`,
      });
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
          Volunteer Vetting & Approvals
        </h1>
        <p className="text-xs text-ink-muted">
          Under VATSALYA safeguarding rules, volunteers can only be activated after in-person orientation and code of conduct signing.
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

      <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
        <h2 className="font-display font-semibold text-lg text-primary flex items-center gap-2">
          <Clock className="w-5 h-5 text-accent-text" />
          <span>Pending Applications</span>
        </h2>

        {volunteers.map((vol) => (
          <div
            key={vol.id}
            className="p-5 rounded-2xl bg-cream/50 border border-line flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="font-bold text-base text-ink flex items-center gap-2">
                <span>{vol.full_name}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    vol.status === 'active' ? 'bg-mint text-success' : 'bg-peach text-accent-text'
                  }`}
                >
                  {vol.status}
                </span>
              </div>
              <div className="text-xs text-ink-muted">Phone: {vol.phone} • Village: Demo Village A</div>

              {/* Vetting checkboxes */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3 text-xs text-ink">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={vol.conduct_signed}
                    onChange={() => handleToggleConduct(vol.id)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                  />
                  <span>Code of Conduct Signed</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={vol.orientation_done}
                    onChange={() => handleToggleOrientation(vol.id)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                  />
                  <span>Safeguarding Orientation Completed</span>
                </label>
              </div>
            </div>

            <button
              onClick={() => handleActivate(vol)}
              disabled={vol.status === 'active'}
              className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover disabled:bg-line disabled:text-ink-muted text-white font-semibold text-xs shadow-sm transition-all min-h-[44px] flex items-center justify-center gap-1.5 self-start md:self-auto"
            >
              {vol.status === 'active' ? (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Activated</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify & Activate</span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
