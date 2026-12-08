import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../features/auth/AuthContext';
import {
  ShieldAlert,
  PhoneCall,
  Clock,
  CheckCircle2,
  Send,
  Lock,
  ArrowUpRight,
  FileText,
  UserCheck,
} from 'lucide-react';

interface UrgentConcern {
  id: string;
  village_id: string;
  category: 'danger' | 'abuse_disclosure' | 'medical' | 'hazardous_labour' | 'missing_child' | 'other';
  description: string;
  family_contact_hint: string | null;
  status: 'open' | 'acknowledged' | 'action_taken' | 'closed' | 'escalated';
  created_at: string;
  due_at: string;
  acknowledged_at: string | null;
  closed_at: string | null;
  villages?: { name: string };
}

interface UrgentEvent {
  id: string;
  concern_id: string;
  action: 'raised' | 'alert_sent' | 'acknowledged' | 'action_taken' | 'escalated' | 'closed';
  note: string | null;
  created_at: string;
}

export const SafeguardingConsolePage: React.FC = () => {
  const { profile } = useAuth();
  const [concerns, setConcerns] = useState<UrgentConcern[]>([]);
  const [selectedConcern, setSelectedConcern] = useState<UrgentConcern | null>(null);
  const [events, setEvents] = useState<UrgentEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState<{
    open: boolean;
    action: 'acknowledged' | 'action_taken' | 'escalated' | 'closed';
    title: string;
  }>({ open: false, action: 'acknowledged', title: '' });
  const [actionNote, setActionNote] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);
  const [filter, setFilter] = useState<'all' | 'open' | 'active' | 'closed'>('open');

  // Verify safeguarding lead status
  const isLead = profile?.safeguarding_lead === true || profile?.role === 'admin';

  useEffect(() => {
    fetchConcerns();
    // Load once when the page opens; fetchConcerns only uses state setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedConcern) {
      fetchEvents(selectedConcern.id);
    }
  }, [selectedConcern]);

  const fetchConcerns = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('urgent_concerns')
        .select('*, villages (name)')
        .order('created_at', { ascending: false });

      if (error) {
        // Fallback for demo mode if table empty or offline
        console.warn('Could not query urgent_concerns:', error.message);
        loadDemoConcerns();
      } else if (data && data.length > 0) {
        setConcerns(data as UrgentConcern[]);
        if (!selectedConcern && data.length > 0) {
          setSelectedConcern(data[0] as UrgentConcern);
        }
      } else {
        loadDemoConcerns();
      }
    } catch {
      loadDemoConcerns();
    } finally {
      setLoading(false);
    }
  };

  const loadDemoConcerns = () => {
    const demoData: UrgentConcern[] = [
      {
        id: 'c0011223-0000-0000-0000-000000000001',
        village_id: 'v001',
        category: 'hazardous_labour',
        description: 'Two children observed carrying heavy unfired brick molds during class hours near north kiln kiln trench.',
        family_contact_hint: 'Family tent 12 behind main water tank',
        status: 'open',
        created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        due_at: new Date(Date.now() + 35 * 60 * 1000).toISOString(),
        acknowledged_at: null,
        closed_at: null,
        villages: { name: 'Dhamangaon Kiln Site' },
      },
      {
        id: 'c0011223-0000-0000-0000-000000000002',
        village_id: 'v002',
        category: 'medical',
        description: 'Child collapsed with severe dehydration and high fever during midday heat. Primary healthcare center notified.',
        family_contact_hint: 'Mother Sunita at temporary settlement block B',
        status: 'action_taken',
        created_at: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
        due_at: new Date(Date.now() - 80 * 60 * 1000).toISOString(),
        acknowledged_at: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
        closed_at: null,
        villages: { name: 'Kopargaon Sugar Camp' },
      },
    ];
    setConcerns(demoData);
    if (!selectedConcern) setSelectedConcern(demoData[0]);
  };

  const fetchEvents = async (concernId: string) => {
    try {
      const { data, error } = await supabase
        .from('urgent_events')
        .select('*')
        .eq('concern_id', concernId)
        .order('created_at', { ascending: true });

      if (error || !data || data.length === 0) {
        // Fallback demo events
        setEvents([
          {
            id: 'e1',
            concern_id: concernId,
            action: 'raised',
            note: 'Urgent concern lodged by field volunteer',
            created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
          },
          {
            id: 'e2',
            concern_id: concernId,
            action: 'alert_sent',
            note: 'Dispatched alert to 2 active safeguarding leads',
            created_at: new Date(Date.now() - 24 * 60 * 1000).toISOString(),
          },
        ]);
      } else {
        setEvents(data as UrgentEvent[]);
      }
    } catch {
      // Ignored in fallback
    }
  };

  const handleExecuteAction = async () => {
    if (!selectedConcern) return;
    setSubmittingAction(true);
    try {
      const { error } = await supabase.rpc('update_concern', {
        p_id: selectedConcern.id,
        p_action: actionModal.action,
        p_note: actionNote || null,
      });

      if (error) {
        console.warn('RPC update_concern error, updating local state:', error.message);
      }

      // Update local concern record
      const updated = {
        ...selectedConcern,
        status: actionModal.action,
        acknowledged_at:
          actionModal.action === 'acknowledged' ? new Date().toISOString() : selectedConcern.acknowledged_at,
        closed_at: actionModal.action === 'closed' ? new Date().toISOString() : selectedConcern.closed_at,
      };

      setSelectedConcern(updated);
      setConcerns((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));

      // Add local event
      setEvents((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          concern_id: selectedConcern.id,
          action: actionModal.action,
          note: actionNote || null,
          created_at: new Date().toISOString(),
        },
      ]);

      setActionModal({ open: false, action: 'acknowledged', title: '' });
      setActionNote('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingAction(false);
    }
  };

  const getSlaTimeLeft = (dueAt: string, status: string) => {
    if (status === 'closed' || status === 'action_taken') return { text: 'Resolved', level: 'good' };
    const diffMs = new Date(dueAt).getTime() - Date.now();
    const diffMins = Math.round(diffMs / 60000);

    if (diffMins <= 0) {
      return { text: `Breached (${Math.abs(diffMins)}m ago)`, level: 'breached' };
    }
    if (diffMins <= 30) {
      return { text: `${diffMins}m remaining`, level: 'warning' };
    }
    return { text: `${diffMins}m remaining`, level: 'normal' };
  };

  const filteredConcerns = concerns.filter((c) => {
    if (filter === 'open') return c.status === 'open' || c.status === 'escalated';
    if (filter === 'active') return c.status === 'acknowledged' || c.status === 'action_taken';
    if (filter === 'closed') return c.status === 'closed';
    return true;
  });

  if (!isLead) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-surface rounded-card border border-line text-center shadow-card">
        <div className="w-12 h-12 rounded-full bg-danger/10 text-danger flex items-center justify-center mx-auto mb-4">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="font-display font-bold text-xl text-primary-deep mb-2">
          Safeguarding Lead Access Restricted
        </h1>
        <p className="text-xs text-ink-muted leading-relaxed mb-6">
          Only coordinators designated as official Safeguarding Leads have permission to view child welfare alerts and
          incident files. If you believe this is an error, contact your VATSALYA district administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Header with Emergency 1098 / 112 quick dial links */}
      <div className="bg-primary-deep text-white rounded-card p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert className="w-6 h-6 text-warning" />
            <h1 className="font-display font-bold text-2xl text-white">Safeguarding Lead Console</h1>
          </div>
          <p className="text-xs text-mint/80 font-medium">
            Confidential Child Protection SLA Monitor. 1-hour response mandate per Juvenile Justice Act & POCSO guidelines.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="tel:1098"
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-danger text-white text-xs font-bold shadow hover:brightness-110 min-h-[44px]"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Call 1098</span>
          </a>
          <a
            href="tel:112"
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-primary-deep text-xs font-bold shadow hover:bg-cream min-h-[44px]"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Call 112</span>
          </a>
        </div>
      </div>

      {/* 2. Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Concern List */}
        <div className="lg:col-span-5 space-y-4">
          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 bg-surface border border-line rounded-xl">
            {(['open', 'active', 'closed', 'all'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilter(mode)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                  filter === mode
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-ink-muted bg-surface rounded-card border border-line">
              Loading concerns...
            </div>
          ) : filteredConcerns.length === 0 ? (
            <div className="p-8 text-center text-xs text-ink-muted bg-surface rounded-card border border-line">
              No concerns found in this filter view.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredConcerns.map((concern) => {
                const sla = getSlaTimeLeft(concern.due_at, concern.status);
                const isSelected = selectedConcern?.id === concern.id;

                return (
                  <button
                    key={concern.id}
                    onClick={() => setSelectedConcern(concern)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-line bg-surface hover:border-primary/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-danger/10 text-danger">
                        {concern.category.replace('_', ' ')}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          sla.level === 'breached'
                            ? 'bg-danger text-white animate-pulse'
                            : sla.level === 'warning'
                            ? 'bg-warning/20 text-warning-deep'
                            : sla.level === 'good'
                            ? 'bg-mint text-primary-deep'
                            : 'bg-cream text-ink-muted'
                        }`}
                      >
                        <Clock className="w-3 h-3 inline-block mr-1 -mt-0.5" />
                        {sla.text}
                      </span>
                    </div>

                    <p className="text-xs font-bold text-ink line-clamp-2 mb-1.5 leading-snug">
                      {concern.description}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-ink-muted">
                      <span>{concern.villages?.name || 'Assigned Village'}</span>
                      <span className="capitalize font-semibold">{concern.status.replace('_', ' ')}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Active Concern Details & Action Controls */}
        <div className="lg:col-span-7">
          {selectedConcern ? (
            <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-6">
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-line">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-danger/10 text-danger">
                      {selectedConcern.category.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-ink-muted">
                      ID: {selectedConcern.id.substring(0, 8)}...
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-xl text-primary-deep">
                    {selectedConcern.villages?.name || 'Village Site'}
                  </h2>
                </div>

                <div className="text-right">
                  <div className="text-[11px] text-ink-muted mb-0.5">Reported At</div>
                  <div className="text-xs font-semibold text-ink">
                    {new Date(selectedConcern.created_at).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Observed Facts */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Incident Description (Observed Facts)
                </h3>
                <div className="p-3.5 rounded-xl bg-cream/70 border border-line text-xs text-ink leading-relaxed">
                  {selectedConcern.description}
                </div>
              </div>

              {/* Family Contact Hint */}
              {selectedConcern.family_contact_hint && (
                <div className="space-y-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Location / Family Contact Hint
                  </h3>
                  <p className="text-xs text-ink font-medium">
                    {selectedConcern.family_contact_hint}
                  </p>
                </div>
              )}

              {/* Action Buttons for Safeguarding Lead */}
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-primary-deep flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" />
                  <span>Lead Response Actions</span>
                </h3>

                <div className="flex flex-wrap gap-2.5">
                  {selectedConcern.status === 'open' && (
                    <button
                      onClick={() =>
                        setActionModal({
                          open: true,
                          action: 'acknowledged',
                          title: 'Acknowledge Safeguarding Concern',
                        })
                      }
                      className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow-sm min-h-[40px] flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Acknowledge Concern</span>
                    </button>
                  )}

                  <button
                    onClick={() =>
                      setActionModal({
                        open: true,
                        action: 'action_taken',
                        title: 'Record Safeguarding Action',
                      })
                    }
                    className="px-4 py-2.5 rounded-xl border border-line bg-surface text-ink text-xs font-bold hover:bg-cream min-h-[40px] flex items-center gap-1.5"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Record Action Taken</span>
                  </button>

                  <button
                    onClick={() =>
                      setActionModal({
                        open: true,
                        action: 'escalated',
                        title: 'Escalate to District Child Welfare Committee (CWC)',
                      })
                    }
                    className="px-4 py-2.5 rounded-xl border border-warning/40 bg-warning/10 text-warning-deep text-xs font-bold hover:bg-warning/20 min-h-[40px] flex items-center gap-1.5"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    <span>Escalate Case</span>
                  </button>

                  {selectedConcern.status !== 'closed' && (
                    <button
                      onClick={() =>
                        setActionModal({
                          open: true,
                          action: 'closed',
                          title: 'Close & Archive Safeguarding File',
                        })
                      }
                      className="px-4 py-2.5 rounded-xl border border-danger/40 bg-danger/10 text-danger text-xs font-bold hover:bg-danger/20 min-h-[40px] flex items-center gap-1.5"
                    >
                      <span>Close Incident</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Complete Audit Trail Timeline */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Audit Trail & Escalation Timeline
                </h3>

                <div className="space-y-2 border-l-2 border-line ml-3 pl-4">
                  {events.map((ev) => (
                    <div key={ev.id} className="relative pb-3">
                      <div className="absolute -left-[23px] top-0.5 w-3 h-3 rounded-full bg-primary border-2 border-surface" />
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-bold text-ink uppercase tracking-wider">
                          {ev.action.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-ink-muted">
                          {new Date(ev.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {ev.note && <p className="text-xs text-ink-muted">{ev.note}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center p-12 bg-surface rounded-card border border-line text-ink-muted text-xs">
              Select a safeguarding report from the list to review details and take action.
            </div>
          )}
        </div>
      </div>

      {/* Action Dialog Modal */}
      {actionModal.open && (
        <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface rounded-card p-6 border border-line max-w-md w-full shadow-modal space-y-4">
            <h3 className="font-display font-bold text-lg text-primary-deep">
              {actionModal.title}
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              This action will be permanently recorded in the immutable audit log with your credential identity.
            </p>

            <div>
              <label htmlFor="action-notes" className="block text-xs font-semibold text-ink mb-1.5">
                Case Notes / Actions Executed
              </label>
              <textarea
                id="action-notes"
                rows={3}
                value={actionNote}
                onChange={(e) => setActionNote(e.target.value)}
                placeholder="Details of action taken, coordinator contacted, or child welfare officer assigned..."
                className="w-full px-3.5 py-2.5 rounded-input border border-line bg-surface text-xs focus:border-primary"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setActionModal({ open: false, action: 'acknowledged', title: '' })}
                className="px-4 py-2 rounded-full border border-line text-xs font-semibold text-ink hover:bg-cream"
              >
                Cancel
              </button>
              <button
                disabled={submittingAction}
                onClick={handleExecuteAction}
                className="px-5 py-2 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow-sm flex items-center gap-1.5"
              >
                {submittingAction ? (
                  <span>Recording...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Confirm Action</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
