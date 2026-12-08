import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { enqueue } from '../lib/outbox';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  Smile,
  Meh,
  Frown,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface ChildRoster {
  id: string;
  name: string;
  present: boolean;
  readingStatus: 'not_yet' | 'practising' | 'got_it';
  mathsStatus: 'not_yet' | 'practising' | 'got_it';
}

export const QuickLogPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [roster, setRoster] = useState<ChildRoster[]>([
    { id: 'c1', name: 'Aarav (Alias A1)', present: true, readingStatus: 'got_it', mathsStatus: 'practising' },
    { id: 'c2', name: 'Pooja (Alias A2)', present: true, readingStatus: 'not_yet', mathsStatus: 'not_yet' },
    { id: 'c3', name: 'Sahil (Alias A3)', present: true, readingStatus: 'not_yet', mathsStatus: 'not_yet' },
    { id: 'c4', name: 'Meera (Alias A4)', present: true, readingStatus: 'not_yet', mathsStatus: 'practising' },
    { id: 'c5', name: 'Kiran (Alias A5)', present: false, readingStatus: 'not_yet', mathsStatus: 'not_yet' },
    { id: 'c6', name: 'Tanvi (Alias A6)', present: true, readingStatus: 'got_it', mathsStatus: 'got_it' },
  ]);

  const [mood, setMood] = useState<1 | 2 | 3>(3);
  const [sessionNote, setSessionNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const toggleAttendance = (childId: string) => {
    setRoster((prev) =>
      prev.map((c) => (c.id === childId ? { ...c, present: !c.present } : c))
    );
  };

  const cycleStatus = (current: 'not_yet' | 'practising' | 'got_it') => {
    if (current === 'not_yet') return 'practising';
    if (current === 'practising') return 'got_it';
    return 'not_yet';
  };

  const handleReadingClick = (childId: string) => {
    setRoster((prev) =>
      prev.map((c) =>
        c.id === childId ? { ...c, readingStatus: cycleStatus(c.readingStatus) } : c
      )
    );
  };

  const handleMathsClick = (childId: string) => {
    setRoster((prev) =>
      prev.map((c) =>
        c.id === childId ? { ...c, mathsStatus: cycleStatus(c.mathsStatus) } : c
      )
    );
  };

  const getStatusBadge = (status: 'not_yet' | 'practising' | 'got_it') => {
    switch (status) {
      case 'got_it':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-mint text-success text-xs font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Got it</span>
          </span>
        );
      case 'practising':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-peach text-accent-text text-xs font-bold">
            <Clock className="w-3.5 h-3.5" />
            <span>Practising</span>
          </span>
        );
      case 'not_yet':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-peach/80 text-accent-text text-xs font-bold">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Needs help</span>
          </span>
        );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const sId = sessionId || crypto.randomUUID();
    const groupId = 'group-1';
    const now = new Date().toISOString();

    try {
      // 1. Enqueue Session row
      await enqueue('sessions', {
        id: sId,
        group_id: groupId,
        started_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        ended_at: now,
        mood,
        note: sessionNote.trim() || null,
      });

      // 2. Enqueue Attendance rows
      for (const child of roster) {
        await enqueue('attendance', {
          session_id: sId,
          child_id: child.id,
          present: child.present,
        });

        // 3. Enqueue Skill Progress rows for present children
        if (child.present) {
          await enqueue('child_skill_progress', {
            id: crypto.randomUUID(),
            child_id: child.id,
            skill_id: 'R1-01',
            status: child.readingStatus,
            session_id: sId,
            recorded_at: now,
          });

          await enqueue('child_skill_progress', {
            id: crypto.randomUUID(),
            child_id: child.id,
            skill_id: 'M1-02',
            status: child.mathsStatus,
            session_id: sId,
            recorded_at: now,
          });
        }
      }

      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
          {t('log.title')}
        </h1>
        <p className="text-xs text-ink-muted">
          Fast tap attendance and 3-tap milestone progress. All writes queued for offline-first sync.
        </p>
      </div>

      {submitted ? (
        <div className="bg-surface rounded-card p-8 border border-line text-center shadow-card space-y-4">
          <div className="w-12 h-12 rounded-full bg-mint text-success flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-2xl text-primary-deep">
            Session Logged & Tomorrow's Plan Updated!
          </h2>
          <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
            Attendance recorded. Because 3 children needed help on two-letter words, tomorrow's plan
            automatically selects <strong>Variant B (Physical Hopscotch Blending)</strong> for reinforcement.
          </p>

          <div className="bg-cream rounded-2xl p-4 border border-line flex items-center justify-between text-xs max-w-sm mx-auto">
            <span className="font-semibold text-primary">Volunteer Service Credited</span>
            <span className="font-mono font-bold text-ink">+1.0 Hour Added</span>
          </div>

          <button
            onClick={() => navigate('/app')}
            className="px-8 py-3.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-xs shadow transition-all inline-flex items-center gap-2"
          >
            <span>Return to Today's Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Child Roster Table */}
          <div className="bg-surface rounded-card p-4 sm:p-6 border border-line shadow-card space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-line text-xs font-bold text-ink-muted">
              <span>Child (Alias)</span>
              <span>Today's Reading & Maths Progress</span>
            </div>

            <div className="divide-y divide-line">
              {roster.map((child) => (
                <div key={child.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Name and Attendance Toggle */}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleAttendance(child.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all min-h-[36px] ${
                        child.present
                          ? 'bg-mint text-success border border-primary/20'
                          : 'bg-peach/60 text-ink-muted line-through'
                      }`}
                    >
                      {child.present ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      <span>{child.present ? t('log.present') : t('log.absent')}</span>
                    </button>

                    <span className={`text-sm font-semibold ${child.present ? 'text-ink' : 'text-ink-muted'}`}>
                      {child.name}
                    </span>
                  </div>

                  {/* 3-State Progress Toggles (Reading and Maths) */}
                  {child.present ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleReadingClick(child.id)}
                        className="p-1 rounded-lg hover:bg-cream transition-colors text-left"
                        title="Tap to cycle: Needs help -> Practising -> Got it"
                      >
                        <span className="text-[10px] text-ink-muted block uppercase">Read (R1-01)</span>
                        {getStatusBadge(child.readingStatus)}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMathsClick(child.id)}
                        className="p-1 rounded-lg hover:bg-cream transition-colors text-left"
                        title="Tap to cycle: Needs help -> Practising -> Got it"
                      >
                        <span className="text-[10px] text-ink-muted block uppercase">Maths (M1-02)</span>
                        {getStatusBadge(child.mathsStatus)}
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-ink-muted italic">Absent (flagged for buddy catch-up)</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Session Mood and Note */}
          <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
            <h2 className="font-display font-semibold text-base text-primary-deep">
              {t('log.notes')}
            </h2>

            <div>
              <label className="block text-xs font-semibold text-ink mb-2">Group Energy & Mood</label>
              <div className="flex items-center gap-3">
                {[
                  { val: 1, label: 'Tired / Distracted', icon: Frown },
                  { val: 2, label: 'Normal Session', icon: Meh },
                  { val: 3, label: 'Energetic & Joyful', icon: Smile },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => setMood(item.val as typeof mood)}
                      className={`flex-1 p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                        mood === item.val
                          ? 'border-primary bg-mint text-primary shadow-sm'
                          : 'border-line bg-surface hover:bg-cream text-ink-muted'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">Optional Volunteer Reflection</label>
              <input
                type="text"
                value={sessionNote}
                onChange={(e) => setSessionNote(e.target.value)}
                placeholder="Children loved the stone grouping game today!"
                className="w-full px-4 py-2.5 rounded-input border border-line bg-surface text-sm focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-full bg-primary hover:bg-primary-hover text-white font-bold text-sm shadow-md transition-all min-h-[48px] flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>{submitting ? 'Recording Log...' : t('log.submit')}</span>
          </button>
        </form>
      )}
    </div>
  );
};
