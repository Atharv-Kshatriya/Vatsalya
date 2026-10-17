import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { DEMO_VOLUNTEERS, DEMO_GROUPS, DEMO_CHILDREN } from '../lib/demoData';
import {
  Shield, Users, MapPin, BookOpen, Settings, UserCheck, UserX,
  ArrowLeft, Lock, Globe, Bell, Database, ChevronRight,
  AlertCircle, Eye, Plus,
} from 'lucide-react';

type AdminTab = 'users' | 'villages' | 'content' | 'settings';

export const AdminPage: React.FC = () => {
  const { profile, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [activatedIds, setActivatedIds] = useState<Set<string>>(new Set());

  if (profile?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="bg-surface rounded-card p-10 border border-line text-center max-w-sm">
          <Lock className="w-12 h-12 text-danger mx-auto mb-4" />
          <h1 className="font-display font-bold text-xl text-primary-deep mb-2">Access Restricted</h1>
          <p className="text-sm text-ink-muted mb-6">Admin panel requires Administrator role. Contact your system administrator.</p>
          <Link to="/" className="px-6 py-2.5 rounded-full bg-primary text-white font-semibold text-sm">Return Home</Link>
        </div>
      </div>
    );
  }

  const pendingVolunteers = DEMO_VOLUNTEERS.filter((v) => v.status === 'pending' && !activatedIds.has(v.id));
  const allVolunteers = DEMO_VOLUNTEERS.map((v) => ({
    ...v,
    status: activatedIds.has(v.id) ? 'active' as const : v.status,
  }));

  const handleActivate = async (id: string) => {
    setActivatingId(id);
    await new Promise((r) => setTimeout(r, 800));
    setActivatedIds((prev) => new Set([...prev, id]));
    setActivatingId(null);
  };

  const TABS: { id: AdminTab; label: string; icon: React.FC<any>; count?: number }[] = [
    { id: 'users', label: 'Users & Roles', icon: Users, count: allVolunteers.length },
    { id: 'villages', label: 'Villages', icon: MapPin, count: 1 },
    { id: 'content', label: 'Lesson Library', icon: BookOpen, count: 6 },
    { id: 'settings', label: 'System Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-cream text-ink">
      {/* Top bar */}
      <header className="h-16 bg-surface border-b border-line px-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-primary transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </Link>
          <div className="h-4 w-px bg-line" />
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-bold text-lg text-primary-deep">Admin Panel</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-danger/10 text-danger font-bold border border-danger/20">ADMIN ONLY</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-ink-muted hidden sm:block">{profile.full_name}</span>
          <button onClick={signOut} className="text-xs font-semibold text-ink-muted hover:text-danger transition-colors">Sign Out</button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Demo ribbon */}
        <div className="mb-6 p-3 rounded-xl bg-peach/30 border border-accent/20 text-xs font-semibold text-accent-text flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          DEMO DATA — This is a synthetic test environment. Actions here simulate real admin operations.
        </div>

        {/* Stats summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Users', value: allVolunteers.length + 2, sub: '2 coordinators, 1 admin' },
            { label: 'Active Volunteers', value: allVolunteers.filter((v) => v.status === 'active').length, sub: `${pendingVolunteers.length} pending` },
            { label: 'Children Enrolled', value: DEMO_CHILDREN.length, sub: 'All consents valid' },
            { label: 'Groups', value: DEMO_GROUPS.length, sub: `${DEMO_GROUPS.reduce((s, g) => s + g.children_count, 0)} children` },
          ].map((stat) => (
            <div key={stat.label} className="bg-surface rounded-card p-4 border border-line shadow-sm">
              <div className="text-2xl font-display font-bold text-primary">{stat.value}</div>
              <div className="text-xs font-semibold text-ink mt-0.5">{stat.label}</div>
              <div className="text-[11px] text-ink-muted">{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* Tab navigation */}
        <div className="flex gap-1 bg-surface border border-line rounded-xl p-1 mb-6 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-fit flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  activeTab === tab.id ? 'bg-primary text-white shadow-sm' : 'text-ink-muted hover:text-ink hover:bg-cream'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
                {tab.count !== undefined && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === tab.id ? 'bg-white/20' : 'bg-cream'}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── USERS TAB ──────────────────────────────────────────────────── */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Pending approvals */}
            {pendingVolunteers.length > 0 && (
              <div className="bg-surface rounded-card p-6 border border-accent/30 shadow-card">
                <h2 className="font-display font-semibold text-lg text-accent-text mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Pending Approvals ({pendingVolunteers.length})
                </h2>
                <div className="space-y-3">
                  {pendingVolunteers.map((v) => (
                    <div key={v.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-cream/50 border border-line">
                      <div>
                        <div className="font-semibold text-sm text-ink">{v.full_name}</div>
                        <div className="text-xs text-ink-muted">{v.email} • Applied {new Date(v.created_at).toLocaleDateString('en-IN')} • Village: {v.village_name}</div>
                        <div className="flex gap-2 mt-1.5 text-[11px]">
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${v.conduct_signed_at ? 'bg-mint text-success' : 'bg-peach text-accent-text'}`}>
                            {v.conduct_signed_at ? '✓ Conduct Form' : '✗ Conduct Form Missing'}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${v.orientation_done_at ? 'bg-mint text-success' : 'bg-peach text-accent-text'}`}>
                            {v.orientation_done_at ? '✓ Orientation' : '✗ Orientation Pending'}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleActivate(v.id)}
                          disabled={activatingId === v.id || !v.conduct_signed_at || !v.orientation_done_at}
                          className="px-4 py-2 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 min-h-[36px]"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          {activatingId === v.id ? 'Activating…' : 'Activate'}
                        </button>
                        <button className="px-4 py-2 rounded-full border border-danger/30 text-danger text-xs font-bold hover:bg-danger/10 transition-colors flex items-center gap-1.5 min-h-[36px]">
                          <UserX className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* All users table */}
            <div className="bg-surface rounded-card p-6 border border-line shadow-card">
              <h2 className="font-display font-semibold text-lg text-primary mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                All Users
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-ink-muted border-b border-line">
                      <th className="text-left pb-3 font-semibold">Name</th>
                      <th className="text-left pb-3 font-semibold">Email</th>
                      <th className="text-left pb-3 font-semibold">Role</th>
                      <th className="text-left pb-3 font-semibold">Status</th>
                      <th className="text-left pb-3 font-semibold">Village</th>
                      <th className="text-right pb-3 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {/* Admin and Coordinator rows */}
                    {[
                      { id: 'admin-1', full_name: 'Anand (Demo Admin)', email: 'admin@demo.example', role: 'admin', status: 'active', village_name: 'All Villages' },
                      { id: 'coord-1', full_name: 'Deepa Kulkarni', email: 'coordinator@demo.example', role: 'coordinator', status: 'active', village_name: 'Wangad Village' },
                    ].map((u) => (
                      <tr key={u.id}>
                        <td className="py-2.5 font-medium text-ink">{u.full_name}</td>
                        <td className="py-2.5 text-ink-muted">{u.email}</td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded-full font-bold capitalize ${u.role === 'admin' ? 'bg-danger/10 text-danger' : 'bg-mint text-success'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-mint text-success font-semibold">Active</span>
                        </td>
                        <td className="py-2.5 text-ink-muted">{u.village_name}</td>
                        <td className="py-2.5 text-right">
                          <button className="text-primary hover:underline font-semibold flex items-center gap-1 ml-auto">
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                    {allVolunteers.map((v) => (
                      <tr key={v.id}>
                        <td className="py-2.5 font-medium text-ink">{v.full_name}</td>
                        <td className="py-2.5 text-ink-muted">{v.email}</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-cream text-ink-muted font-semibold">volunteer</span>
                        </td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${v.status === 'active' ? 'bg-mint text-success' : 'bg-peach text-accent-text'}`}>
                            {v.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-ink-muted">{v.village_name}</td>
                        <td className="py-2.5 text-right">
                          <button className="text-primary hover:underline font-semibold flex items-center gap-1 ml-auto">
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── VILLAGES TAB ──────────────────────────────────────────────────── */}
        {activeTab === 'villages' && (
          <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-lg text-primary flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Villages
              </h2>
              <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-all">
                <Plus className="w-3.5 h-3.5" /> Add Village
              </button>
            </div>
            <div className="divide-y divide-line">
              {[
                { name: 'Wangad Village', block: 'Nashik Block', district: 'Nashik', volunteers: 2, children: DEMO_CHILDREN.length, groups: DEMO_GROUPS.length },
              ].map((v) => (
                <div key={v.name} className="py-4 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm text-ink">{v.name}</div>
                    <div className="text-xs text-ink-muted">{v.block} • {v.district} District</div>
                    <div className="flex gap-3 mt-1.5 text-[11px] text-ink-muted">
                      <span>{v.volunteers} active volunteers</span>
                      <span>{v.children} enrolled children</span>
                      <span>{v.groups} groups</span>
                    </div>
                  </div>
                  <button className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                    Manage <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── CONTENT TAB ──────────────────────────────────────────────────── */}
        {activeTab === 'content' && (
          <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-lg text-primary flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Lesson Library
              </h2>
              <span className="text-xs px-3 py-1 rounded-full bg-peach text-accent-text font-bold">Marathi review pending — TODO(human)</span>
            </div>
            {[
              { id: 'R1-01', subject: 'Reading', level: 1, name: 'Two-Letter Word Blending', status: 'approved' },
              { id: 'R1-02', subject: 'Reading', level: 1, name: 'Three-Letter Word Reading', status: 'approved' },
              { id: 'R2-01', subject: 'Reading', level: 2, name: 'Short Sentence Comprehension', status: 'draft' },
              { id: 'M1-01', subject: 'Maths', level: 1, name: 'Counting to 20 with Objects', status: 'approved' },
              { id: 'M1-02', subject: 'Maths', level: 1, name: 'Grouping Tens and Ones', status: 'approved' },
              { id: 'M2-01', subject: 'Maths', level: 2, name: 'Addition up to 100', status: 'draft' },
            ].map((lesson) => (
              <div key={lesson.id} className="flex items-center justify-between py-3 border-b border-line last:border-0">
                <div>
                  <div className="font-semibold text-sm text-ink">{lesson.name}</div>
                  <div className="text-xs text-ink-muted">{lesson.id} • {lesson.subject} Level {lesson.level}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${lesson.status === 'approved' ? 'bg-mint text-success' : 'bg-peach text-accent-text'}`}>
                    {lesson.status}
                  </span>
                  <button className="text-primary hover:underline text-xs font-semibold">Edit</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── SETTINGS TAB ──────────────────────────────────────────────────── */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            {[
              { icon: Lock, title: 'Session & Security', desc: 'JWT expiry: 1 hour. Volunteer idle timeout: 12 hours. Coordinator idle timeout: 30 minutes.', action: 'Configured' },
              { icon: Globe, title: 'Languages', desc: 'Active: English (en), Marathi (mr). Hindi (hi) translation placeholder. i18next fallback: en.', action: 'Manage' },
              { icon: Bell, title: 'Notifications & SMS', desc: 'SMS provider: Log-only mode (key not set). Urgent concern alerts: Email to safeguarding lead.', action: 'Configure — TODO(human)' },
              { icon: Database, title: 'Data & Backups', desc: 'Database: Supabase PostgreSQL. Region: Mumbai (ap-south-1) or closest available. Daily backups enabled.', action: 'View Logs' },
            ].map((setting) => {
              const Icon = setting.icon;
              return (
                <div key={setting.title} className="bg-surface rounded-card p-5 border border-line shadow-sm flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-mint flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-ink">{setting.title}</div>
                      <div className="text-xs text-ink-muted mt-0.5 leading-relaxed">{setting.desc}</div>
                    </div>
                  </div>
                  <button className="text-xs font-bold text-primary hover:underline whitespace-nowrap mt-1">{setting.action}</button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
