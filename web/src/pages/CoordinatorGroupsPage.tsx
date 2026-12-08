import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Users, Clock, BookOpen, CheckCircle2 } from 'lucide-react';

interface GroupItem {
  id: string;
  name: string;
  session_minutes: 30 | 45 | 60;
  teaching_days: number[];
  materials: 'none' | 'slate' | 'cards';
  language: 'mr' | 'en' | 'hi';
  volunteer_name: string;
  child_count: number;
}

export const CoordinatorGroupsPage: React.FC = () => {
  const [groups, setGroups] = useState<GroupItem[]>([
    {
      id: 'group-1',
      name: 'Morning Batch (L0-L1)',
      session_minutes: 60,
      teaching_days: [1, 2, 3, 4, 5],
      materials: 'slate',
      language: 'mr',
      volunteer_name: 'Savitri',
      child_count: 6,
    },
    {
      id: 'group-2',
      name: 'Afternoon Batch (L1-L2)',
      session_minutes: 60,
      teaching_days: [1, 2, 3, 4, 5],
      materials: 'slate',
      language: 'mr',
      volunteer_name: 'Ramesh',
      child_count: 6,
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [sessionMinutes, setSessionMinutes] = useState<30 | 45 | 60>(60);
  const [materials, setMaterials] = useState<'none' | 'slate' | 'cards'>('slate');
  const [language, setLanguage] = useState<'mr' | 'en' | 'hi'>('mr');

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const newGroup: GroupItem = {
      id: crypto.randomUUID(),
      name,
      session_minutes: sessionMinutes,
      teaching_days: [1, 2, 3, 4, 5],
      materials,
      language,
      volunteer_name: 'Unassigned',
      child_count: 0,
    };

    try {
      await supabase.from('groups').insert({
        id: newGroup.id,
        village_id: '11111111-1111-1111-1111-111111111111',
        name: newGroup.name,
        session_minutes: newGroup.session_minutes,
        materials: newGroup.materials,
        language: newGroup.language,
      });
    } catch {
      // local mock fallback
    }

    setGroups([...groups, newGroup]);
    setShowModal(false);
    setName('');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
            Village Teaching Groups
          </h1>
          <p className="text-xs text-ink-muted">
            Manage session duration, available materials, and assigned children per cohort.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-sm transition-all min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Group</span>
        </button>
      </div>

      {/* Groups List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {groups.map((group) => (
          <div
            key={group.id}
            className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4 hover:border-primary/40 transition-colors"
          >
            <div className="flex justify-between items-start">
              <div>
                <h2 className="font-display font-semibold text-lg text-ink">{group.name}</h2>
                <div className="text-xs text-ink-muted">Volunteer: {group.volunteer_name}</div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-mint text-primary">
                {group.child_count} Children
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-line text-xs">
              <div className="flex items-center gap-1.5 text-ink-muted">
                <Clock className="w-3.5 h-3.5 text-primary" />
                <span>{group.session_minutes} Mins</span>
              </div>
              <div className="flex items-center gap-1.5 text-ink-muted">
                <BookOpen className="w-3.5 h-3.5 text-primary" />
                <span className="capitalize">{group.materials}</span>
              </div>
              <div className="flex items-center gap-1.5 text-ink-muted">
                <Users className="w-3.5 h-3.5 text-primary" />
                <span>Mon-Fri</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Group Creation */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-surface rounded-card p-6 max-w-md w-full border border-line shadow-raised space-y-4">
            <h2 className="font-display font-bold text-xl text-primary-deep">
              Create Village Group
            </h2>

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">Group Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Afternoon Primary Batch"
                  className="w-full px-4 py-2.5 rounded-input border border-line bg-surface text-sm focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">Session Duration</label>
                <select
                  value={sessionMinutes}
                  onChange={(e) => setSessionMinutes(Number(e.target.value) as typeof sessionMinutes)}
                  className="w-full px-4 py-2.5 rounded-input border border-line bg-surface text-sm focus:border-primary"
                >
                  <option value={60}>60 Minutes (Standard Daily Loop)</option>
                  <option value={45}>45 Minutes (Compressed Rhythm)</option>
                  <option value={30}>30 Minutes (Alternating Daily Subject)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">Available Materials</label>
                <select
                  value={materials}
                  onChange={(e) => setMaterials(e.target.value as typeof materials)}
                  className="w-full px-4 py-2.5 rounded-input border border-line bg-surface text-sm focus:border-primary"
                >
                  <option value="none">Zero-Cost (Stones, sticks, ground drawing)</option>
                  <option value="slate">Slates & Chalk</option>
                  <option value="cards">Printed Cards & Worksheets</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">Instruction Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as typeof language)}
                  className="w-full px-4 py-2.5 rounded-input border border-line bg-surface text-sm focus:border-primary"
                >
                  <option value="mr">मराठी (Marathi)</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="en">English</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-full border border-line text-xs font-semibold hover:bg-cream"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-primary text-white text-xs font-semibold hover:bg-primary-hover shadow"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />
                  Save Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
