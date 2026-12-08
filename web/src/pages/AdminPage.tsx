import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, UserRole, AccountStatus } from '../features/auth/AuthContext';
import { DEMO_VOLUNTEERS, DEMO_GROUPS, DEMO_CHILDREN } from '../lib/demoData';
import {
  Shield, Users, MapPin, BookOpen, Settings, UserCheck, UserX,
  Lock, Globe, Bell, Database, ChevronRight,
  AlertCircle, Eye, Plus, RefreshCw,
  FileCheck, Home, ExternalLink, Activity,
  X, CheckCircle2,
} from 'lucide-react';

type AdminTab = 'users' | 'villages' | 'content' | 'settings' | 'audit';

interface ManagedUser {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: AccountStatus;
  village_name: string;
  conduct_signed_at?: string;
  orientation_done_at?: string;
  created_at: string;
  sessions_held?: number;
}

interface ManagedVillage {
  id: string;
  name: string;
  block: string;
  district: string;
  corridor_type: string;
  volunteers: number;
  children: number;
  groups: number;
}

interface ManagedLesson {
  id: string;
  subject: 'Reading' | 'Maths';
  level: number;
  name: string;
  status: 'draft' | 'approved';
  duration_min: number;
  materials_level: string;
}

interface AuditEntry {
  id: string;
  action: string;
  target: string;
  actor: string;
  timestamp: string;
}

export const AdminPage: React.FC = () => {
  const { profile, signOut } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [searchQuery, _setSearchQuery] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // ── 1. USERS STATE ────────────────────────────────────────────────────────
  const [users, setUsers] = useState<ManagedUser[]>([
    {
      id: 'admin-0001',
      full_name: 'Anand (System Admin)',
      email: 'admin@demo.example',
      phone: '+91 98230 11001',
      role: 'admin',
      status: 'active',
      village_name: 'All Villages',
      conduct_signed_at: '2026-08-01T00:00:00Z',
      orientation_done_at: '2026-08-01T00:00:00Z',
      created_at: '2026-08-01T00:00:00Z',
    },
    {
      id: 'coord-0001',
      full_name: 'Deepa Kulkarni',
      email: 'coordinator@demo.example',
      phone: '+91 98230 22002',
      role: 'coordinator',
      status: 'active',
      village_name: 'Wangad Village',
      conduct_signed_at: '2026-08-10T00:00:00Z',
      orientation_done_at: '2026-08-12T00:00:00Z',
      created_at: '2026-08-05T00:00:00Z',
      sessions_held: 30,
    },
    ...DEMO_VOLUNTEERS.map((v) => ({
      id: v.id,
      full_name: v.full_name,
      email: v.email,
      phone: v.phone || '+91 98230 XXXXX',
      role: 'volunteer' as UserRole,
      status: v.status as AccountStatus,
      village_name: v.village_name,
      conduct_signed_at: v.conduct_signed_at,
      orientation_done_at: v.orientation_done_at,
      created_at: v.created_at,
      sessions_held: v.sessions_held,
    })),
  ]);

  // Selected user for inspection modal
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    role: 'volunteer' as UserRole,
    village_name: 'Wangad Village',
  });

  // ── 2. VILLAGES STATE ─────────────────────────────────────────────────────
  const [villages, setVillages] = useState<ManagedVillage[]>([
    {
      id: 'vil-001',
      name: 'Wangad Village',
      block: 'Rahata Block',
      district: 'Ahmednagar',
      corridor_type: 'Sugarcane Mill Corridor',
      volunteers: 2,
      children: DEMO_CHILDREN.length,
      groups: DEMO_GROUPS.length,
    },
    {
      id: 'vil-002',
      name: 'Kopargaon Settlement',
      block: 'Kopargaon Block',
      district: 'Ahmednagar',
      corridor_type: 'Brick Kiln Workers Camp',
      volunteers: 1,
      children: 14,
      groups: 1,
    },
  ]);
  const [isAddVillageModalOpen, setIsAddVillageModalOpen] = useState(false);
  const [newVillageForm, setNewVillageForm] = useState({
    name: '',
    block: '',
    district: 'Ahmednagar',
    corridor_type: 'Seasonal Migration Corridor',
  });

  // ── 3. LESSONS STATE ──────────────────────────────────────────────────────
  const [lessons, setLessons] = useState<ManagedLesson[]>([
    { id: 'R1-01', subject: 'Reading', level: 1, name: 'Two-Letter Word Blending', status: 'approved', duration_min: 15, materials_level: 'none' },
    { id: 'R1-02', subject: 'Reading', level: 1, name: 'Three-Letter Word Reading', status: 'approved', duration_min: 20, materials_level: 'cards' },
    { id: 'R2-01', subject: 'Reading', level: 2, name: 'Short Sentence Comprehension', status: 'draft', duration_min: 25, materials_level: 'slate' },
    { id: 'M1-01', subject: 'Maths', level: 1, name: 'Counting to 20 with Objects', status: 'approved', duration_min: 15, materials_level: 'none' },
    { id: 'M1-02', subject: 'Maths', level: 1, name: 'Grouping Tens and Ones', status: 'approved', duration_min: 20, materials_level: 'cards' },
    { id: 'M2-01', subject: 'Maths', level: 2, name: 'Addition up to 100', status: 'draft', duration_min: 25, materials_level: 'slate' },
  ]);

  // ── 4. AUDIT LOG STATE ────────────────────────────────────────────────────
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([
    { id: 'log-1', action: 'PORTAL_BOOTSTRAP', target: 'Admin Environment Initialized', actor: 'Anand (System Admin)', timestamp: 'Just now' },
    { id: 'log-2', action: 'VETTING_VERIFIED', target: 'Savitri Gaikwad (Conduct & Safeguarding)', actor: 'Deepa Kulkarni (Coordinator)', timestamp: '2 hours ago' },
    { id: 'log-3', action: 'GROUP_CONFIGURED', target: 'Wangad Morning Batch', actor: 'Deepa Kulkarni (Coordinator)', timestamp: 'Yesterday' },
  ]);

  // Helper: notify
  const showNotification = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  const addAudit = (action: string, target: string) => {
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        action,
        target,
        actor: profile?.full_name || 'Admin',
        timestamp: 'Just now',
      },
      ...prev,
    ]);
  };

  // User Actions
  const handleVerifyVetting = (id: string) => {
    const now = new Date().toISOString();
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, conduct_signed_at: now, orientation_done_at: now }
          : u
      )
    );
    const userObj = users.find((u) => u.id === id);
    addAudit('VETTING_COMPLETED', `${userObj?.full_name}: Conduct signed and Safeguarding orientation verified`);
    showNotification(`Recorded vetting documents for ${userObj?.full_name || 'volunteer'}. You can now activate them!`);
  };

  const handleActivateUser = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: 'active' } : u))
    );
    const userObj = users.find((u) => u.id === id);
    addAudit('USER_ACTIVATED', `${userObj?.full_name} (${userObj?.role}) activated`);
    showNotification(`Activated ${userObj?.full_name || 'volunteer'} successfully.`);
  };

  const handleRejectUser = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: 'disabled' } : u))
    );
    const userObj = users.find((u) => u.id === id);
    addAudit('USER_DISABLED', `${userObj?.full_name} application rejected/disabled`);
    showNotification(`Rejected/Disabled account for ${userObj?.full_name}.`);
  };

  const handleChangeRole = (id: string, newRole: UserRole) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role: newRole } : u))
    );
    const userObj = users.find((u) => u.id === id);
    addAudit('ROLE_CHANGED', `${userObj?.full_name} changed to ${newRole}`);
    showNotification(`Role updated to ${newRole} for ${userObj?.full_name}.`);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.full_name || !newUserForm.email) return;

    const created: ManagedUser = {
      id: `usr-${Date.now()}`,
      full_name: newUserForm.full_name,
      email: newUserForm.email,
      phone: newUserForm.phone || '+91 98000 00000',
      role: newUserForm.role,
      status: 'active',
      village_name: newUserForm.village_name,
      conduct_signed_at: new Date().toISOString(),
      orientation_done_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      sessions_held: 0,
    };

    setUsers((prev) => [created, ...prev]);
    addAudit('USER_CREATED', `${created.full_name} created as ${created.role}`);
    setIsAddUserModalOpen(false);
    setNewUserForm({ full_name: '', email: '', phone: '', role: 'volunteer', village_name: 'Wangad Village' });
    showNotification(`Created new user account for ${created.full_name}!`);
  };

  // Village Actions
  const handleCreateVillage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVillageForm.name || !newVillageForm.block) return;

    const created: ManagedVillage = {
      id: `vil-${Date.now()}`,
      name: newVillageForm.name,
      block: newVillageForm.block,
      district: newVillageForm.district,
      corridor_type: newVillageForm.corridor_type,
      volunteers: 0,
      children: 0,
      groups: 0,
    };

    setVillages((prev) => [...prev, created]);
    addAudit('VILLAGE_ADDED', `${created.name} (${created.district}) registered`);
    setIsAddVillageModalOpen(false);
    setNewVillageForm({ name: '', block: '', district: 'Ahmednagar', corridor_type: 'Seasonal Migration Corridor' });
    showNotification(`Added village ${created.name} to operational network!`);
  };

  // Lesson Actions
  const handleToggleLessonStatus = (id: string) => {
    setLessons((prev) =>
      prev.map((l) =>
        l.id === id
          ? { ...l, status: l.status === 'approved' ? 'draft' : 'approved' }
          : l
      )
    );
    const lObj = lessons.find((l) => l.id === id);
    const newStatus = lObj?.status === 'approved' ? 'draft' : 'approved';
    addAudit('LESSON_STATUS_CHANGED', `${lObj?.id} set to ${newStatus}`);
    showNotification(`Lesson ${lObj?.id} marked as ${newStatus}.`);
  };

  // Filtered users
  const filteredUsers = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.village_name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingVolunteers = users.filter((u) => u.status === 'pending');
  const activeVolunteersCount = users.filter((u) => u.role === 'volunteer' && u.status === 'active').length;

  return (
    <div className="min-h-screen bg-cream text-ink">
      {/* ── TOP HEADER & NAVIGATION ────────────────────────────────────────── */}
      <header className="h-16 bg-surface border-b border-line px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-primary transition-colors pr-2 border-r border-line"
            title="Return to Public Website"
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Website</span>
          </Link>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-danger/10 text-danger flex items-center justify-center font-bold">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base sm:text-lg text-primary-deep leading-tight">
                  Admin Operations Suite
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-danger text-white font-bold">
                  ADMIN
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Portal Switcher & User Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/app"
            className="hidden md:inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-mint text-primary hover:bg-mint/80 transition-colors"
          >
            <span>Volunteer Portal</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <Link
            to="/coord"
            className="hidden md:inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-mint text-primary hover:bg-mint/80 transition-colors"
          >
            <span>Coordinator Portal</span>
            <ExternalLink className="w-3 h-3" />
          </Link>

          <div className="h-4 w-px bg-line hidden sm:block" />
          <span className="text-xs font-medium text-ink-muted hidden sm:block">
            {profile?.full_name || 'Admin'}
          </span>
          <button
            onClick={signOut}
            className="px-3 py-1 rounded-full border border-line text-xs font-bold text-ink-muted hover:text-danger hover:border-danger/30 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Dynamic feedback toast */}
        {feedbackMsg && (
          <div className="p-3.5 rounded-xl bg-mint text-primary-deep font-semibold text-xs flex items-center justify-between border border-success/30 shadow-sm animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success" />
              <span>{feedbackMsg}</span>
            </div>
            <button onClick={() => setFeedbackMsg(null)} className="text-ink-muted hover:text-ink">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* KPI Stats Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-surface rounded-card p-4 border border-line shadow-sm">
            <div className="text-xs font-semibold text-ink-muted flex items-center justify-between">
              <span>Total Users</span>
              <Users className="w-4 h-4 text-primary" />
            </div>
            <div className="text-2xl font-display font-bold text-ink mt-1">{users.length}</div>
            <div className="text-[11px] text-ink-muted mt-0.5">
              {users.filter((u) => u.role === 'coordinator').length} coords, {users.filter((u) => u.role === 'volunteer').length} volunteers
            </div>
          </div>

          <div className="bg-surface rounded-card p-4 border border-line shadow-sm">
            <div className="text-xs font-semibold text-ink-muted flex items-center justify-between">
              <span>Active Field Volunteers</span>
              <UserCheck className="w-4 h-4 text-success" />
            </div>
            <div className="text-2xl font-display font-bold text-success mt-1">{activeVolunteersCount}</div>
            <div className="text-[11px] text-ink-muted mt-0.5">
              {pendingVolunteers.length > 0 ? (
                <span className="text-accent-text font-bold">{pendingVolunteers.length} pending review</span>
              ) : (
                'All vetted & active'
              )}
            </div>
          </div>

          <div className="bg-surface rounded-card p-4 border border-line shadow-sm">
            <div className="text-xs font-semibold text-ink-muted flex items-center justify-between">
              <span>Network Villages</span>
              <MapPin className="w-4 h-4 text-primary" />
            </div>
            <div className="text-2xl font-display font-bold text-ink mt-1">{villages.length}</div>
            <div className="text-[11px] text-ink-muted mt-0.5">Ahmednagar & Nashik corridors</div>
          </div>

          <div className="bg-surface rounded-card p-4 border border-line shadow-sm">
            <div className="text-xs font-semibold text-ink-muted flex items-center justify-between">
              <span>Lesson Library</span>
              <BookOpen className="w-4 h-4 text-primary" />
            </div>
            <div className="text-2xl font-display font-bold text-ink mt-1">{lessons.length}</div>
            <div className="text-[11px] text-ink-muted mt-0.5">
              {lessons.filter((l) => l.status === 'approved').length} approved, {lessons.filter((l) => l.status === 'draft').length} draft
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-surface border border-line rounded-xl p-1 overflow-x-auto shadow-xs">
          {[
            { id: 'users', label: 'Users & Roles', icon: Users, count: users.length },
            { id: 'villages', label: 'Villages & Areas', icon: MapPin, count: villages.length },
            { id: 'content', label: 'Lesson Library', icon: BookOpen, count: lessons.length },
            { id: 'audit', label: 'Audit Logs', icon: Activity, count: auditLogs.length },
            { id: 'settings', label: 'System Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`flex-1 min-w-fit flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink hover:bg-cream'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-cream text-ink-muted'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── 1. USERS & ROLES TAB ─────────────────────────────────────────── */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Pending Approvals Queue (Actionable) */}
            {pendingVolunteers.length > 0 && (
              <div className="bg-surface rounded-card p-6 border border-accent/40 shadow-card">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-semibold text-lg text-accent-text flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-accent" />
                    Pending Volunteer Approvals ({pendingVolunteers.length})
                  </h2>
                  <span className="text-xs text-ink-muted">
                    Vetting requires verified Code of Conduct & Safeguarding Orientation.
                  </span>
                </div>

                <div className="space-y-3">
                  {pendingVolunteers.map((v) => {
                    const hasVetting = !!v.conduct_signed_at && !!v.orientation_done_at;
                    return (
                      <div
                        key={v.id}
                        className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-cream/50 border border-line"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-ink">{v.full_name}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-peach text-accent-text font-bold">
                              PENDING
                            </span>
                          </div>
                          <div className="text-xs text-ink-muted mt-0.5">
                            {v.email} • {v.phone} • Village: <span className="font-medium text-ink">{v.village_name}</span>
                          </div>

                          {/* Vetting badges */}
                          <div className="flex gap-2 mt-2 text-[11px]">
                            <span
                              className={`px-2 py-0.5 rounded-full font-semibold ${
                                v.conduct_signed_at ? 'bg-mint text-success' : 'bg-peach text-accent-text'
                              }`}
                            >
                              {v.conduct_signed_at ? '✓ Conduct Form Signed' : '✗ Conduct Form Missing'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full font-semibold ${
                                v.orientation_done_at ? 'bg-mint text-success' : 'bg-peach text-accent-text'
                              }`}
                            >
                              {v.orientation_done_at ? '✓ Orientation Complete' : '✗ Orientation Pending'}
                            </span>
                          </div>
                        </div>

                        {/* Operational Actions */}
                        <div className="flex items-center gap-2 flex-wrap">
                          {!hasVetting && (
                            <button
                              type="button"
                              onClick={() => handleVerifyVetting(v.id)}
                              className="px-3 py-1.5 rounded-lg border border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary text-xs font-semibold flex items-center gap-1 transition-colors"
                            >
                              <FileCheck className="w-3.5 h-3.5" />
                              Verify Vetting
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleActivateUser(v.id)}
                            disabled={!hasVetting}
                            className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-xs"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            Activate
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRejectUser(v.id)}
                            className="px-3 py-1.5 rounded-lg border border-danger/30 text-danger text-xs font-bold hover:bg-danger/10 transition-colors flex items-center gap-1"
                          >
                            <UserX className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* All Users Directory with Filter and Search */}
            <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  <h2 className="font-display font-semibold text-lg text-primary-deep">
                    User Accounts & Permissions
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-line bg-cream text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="all">All Roles</option>
                    <option value="admin">Admins</option>
                    <option value="coordinator">Coordinators</option>
                    <option value="volunteer">Volunteers</option>
                  </select>

                  <button
                    onClick={() => setIsAddUserModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-bold flex items-center gap-1 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add User</span>
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-line text-ink-muted">
                      <th className="text-left pb-3 font-semibold">User</th>
                      <th className="text-left pb-3 font-semibold">Email & Phone</th>
                      <th className="text-left pb-3 font-semibold">Role</th>
                      <th className="text-left pb-3 font-semibold">Status</th>
                      <th className="text-left pb-3 font-semibold">Assigned Village</th>
                      <th className="text-right pb-3 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-cream/40 transition-colors">
                        <td className="py-3 font-medium text-ink">
                          <div>{u.full_name}</div>
                          <div className="text-[10px] text-ink-muted font-mono">{u.id}</div>
                        </td>
                        <td className="py-3 text-ink-muted">
                          <div>{u.email}</div>
                          <div className="text-[10px]">{u.phone}</div>
                        </td>
                        <td className="py-3">
                          <select
                            value={u.role}
                            onChange={(e) => handleChangeRole(u.id, e.target.value as UserRole)}
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                              u.role === 'admin'
                                ? 'bg-danger/10 text-danger border-danger/20'
                                : u.role === 'coordinator'
                                ? 'bg-mint text-success border-success/20'
                                : 'bg-cream text-ink border-line'
                            }`}
                          >
                            <option value="volunteer">volunteer</option>
                            <option value="coordinator">coordinator</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                              u.status === 'active'
                                ? 'bg-mint text-success'
                                : u.status === 'pending'
                                ? 'bg-peach text-accent-text'
                                : 'bg-danger/10 text-danger'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 text-ink-muted">{u.village_name}</td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelectedUser(u)}
                              className="text-primary hover:underline font-semibold flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View
                            </button>
                            {u.status === 'active' ? (
                              <button
                                onClick={() => handleRejectUser(u.id)}
                                className="text-danger hover:underline font-semibold text-[11px]"
                                title="Disable account"
                              >
                                Disable
                              </button>
                            ) : (
                              <button
                                onClick={() => handleActivateUser(u.id)}
                                className="text-success hover:underline font-semibold text-[11px]"
                                title="Activate account"
                              >
                                Activate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── 2. VILLAGES & AREAS TAB ──────────────────────────────────────── */}
        {activeTab === 'villages' && (
          <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-semibold text-lg text-primary flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Operational Villages & Migration Corridors
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Manage geographic scope and local coordinator-volunteer clusters.
                </p>
              </div>

              <button
                onClick={() => setIsAddVillageModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Add Village
              </button>
            </div>

            <div className="divide-y divide-line">
              {villages.map((v) => (
                <div key={v.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-ink">{v.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-mint text-primary font-semibold">
                        {v.corridor_type}
                      </span>
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5">
                      {v.block} • {v.district} District • Maharashtra
                    </div>
                    <div className="flex gap-4 mt-2 text-[11px] text-ink-muted font-medium">
                      <span className="text-ink">✓ {v.volunteers} Active Volunteers</span>
                      <span className="text-ink">✓ {v.children} Enrolled Children</span>
                      <span className="text-ink">✓ {v.groups} Learning Groups</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => showNotification(`Opened management console for ${v.name}`)}
                      className="px-3 py-1.5 rounded-lg border border-line bg-cream hover:bg-surface text-xs font-semibold text-primary flex items-center gap-1"
                    >
                      Manage Scope <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── 3. LESSON LIBRARY TAB ────────────────────────────────────────── */}
        {activeTab === 'content' && (
          <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-semibold text-lg text-primary flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  FLN Lesson & Assessment Library
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Approve curriculum cards, manage activity instructions, and inspect variants.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-mint text-success font-semibold">
                  English & Marathi Ready
                </span>
              </div>
            </div>

            <div className="divide-y divide-line">
              {lessons.map((lesson) => (
                <div key={lesson.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-ink">{lesson.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-cream font-mono font-semibold text-ink-muted border border-line">
                        {lesson.id}
                      </span>
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5">
                      {lesson.subject} • Level {lesson.level} • {lesson.duration_min} mins • Materials: {lesson.materials_level}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleLessonStatus(lesson.id)}
                      className={`text-[10px] px-2.5 py-1 rounded-full font-bold transition-all ${
                        lesson.status === 'approved'
                          ? 'bg-mint text-success hover:bg-peach hover:text-accent-text'
                          : 'bg-peach text-accent-text hover:bg-mint hover:text-success'
                      }`}
                      title="Click to toggle status"
                    >
                      {lesson.status.toUpperCase()} (toggle)
                    </button>
                    <button
                      onClick={() => showNotification(`Loaded lesson card ${lesson.id} for preview.`)}
                      className="text-primary hover:underline text-xs font-semibold"
                    >
                      Inspect
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── 4. AUDIT LOGS TAB ────────────────────────────────────────────── */}
        {activeTab === 'audit' && (
          <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-semibold text-lg text-primary flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  System Audit Trail & Security Events
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Append-only immutable audit log for compliance, safeguarding, and funding reports.
                </p>
              </div>
              <button
                onClick={() => showNotification('Audit trail verified and synced with server.')}
                className="px-3 py-1 rounded-lg border border-line text-xs font-semibold text-ink hover:bg-cream flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5 text-primary" /> Refresh
              </button>
            </div>

            <div className="divide-y divide-line text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded bg-cream border border-line">
                        {log.action}
                      </span>
                      <span className="font-semibold text-ink">{log.target}</span>
                    </div>
                    <div className="text-ink-muted text-[11px] mt-0.5">
                      Triggered by: <span className="font-medium text-ink">{log.actor}</span>
                    </div>
                  </div>
                  <span className="text-ink-muted text-[11px] whitespace-nowrap">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── 5. SYSTEM SETTINGS TAB ───────────────────────────────────────── */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            {[
              {
                icon: Database,
                title: 'PostgreSQL Database & RLS Security',
                desc: 'Row Level Security active on all 14 tables. Scoped strictly by village.',
                action: 'Operational',
                badge: 'HEALTHY',
              },
              {
                icon: Lock,
                title: 'Session & Cryptographic Storage',
                desc: 'WebCrypto AES-GCM local storage encryption active. JWT expiry set to 1 hour.',
                action: 'Configured',
                badge: 'ACTIVE',
              },
              {
                icon: Bell,
                title: 'Emergency SMS & Childline 1098 Alerting',
                desc: 'Safeguarding lead alerts dispatched on urgent concern raise. Offline pre-filled SMS enabled.',
                action: 'Configured',
                badge: 'ONLINE',
              },
              {
                icon: Globe,
                title: 'Internationalization & Languages',
                desc: 'Supported locales: English (en) and Marathi (mr). Hindi (hi) ready for activation.',
                action: 'Manage',
                badge: '2 READY',
              },
            ].map((setting) => {
              const Icon = setting.icon;
              return (
                <div
                  key={setting.title}
                  className="bg-surface rounded-card p-5 border border-line shadow-sm flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-mint flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-ink">{setting.title}</span>
                        <span className="text-[10px] px-2 py-0.2 rounded-full bg-mint text-success font-bold">
                          {setting.badge}
                        </span>
                      </div>
                      <div className="text-xs text-ink-muted mt-1 leading-relaxed">{setting.desc}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => showNotification(`${setting.title} settings verified.`)}
                    className="text-xs font-bold text-primary hover:underline whitespace-nowrap mt-1"
                  >
                    {setting.action}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── MODAL: VIEW USER DETAILS ────────────────────────────────────────── */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-card p-6 border border-line max-w-md w-full space-y-4 shadow-raised">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="font-display font-bold text-lg text-primary-deep">User Profile Inspection</h3>
              <button onClick={() => setSelectedUser(null)} className="text-ink-muted hover:text-ink">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] text-ink-muted block">Full Name</label>
                <div className="font-bold text-sm text-ink">{selectedUser.full_name}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-ink-muted block">Email</label>
                  <div className="font-medium text-ink">{selectedUser.email}</div>
                </div>
                <div>
                  <label className="text-[11px] text-ink-muted block">Phone</label>
                  <div className="font-medium text-ink">{selectedUser.phone}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-ink-muted block">Assigned Role</label>
                  <span className="px-2 py-0.5 rounded-full font-bold bg-mint text-primary capitalize">
                    {selectedUser.role}
                  </span>
                </div>
                <div>
                  <label className="text-[11px] text-ink-muted block">Account Status</label>
                  <span className="px-2 py-0.5 rounded-full font-bold bg-cream text-ink capitalize">
                    {selectedUser.status}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-[11px] text-ink-muted block">Village Scope</label>
                <div className="font-medium text-ink">{selectedUser.village_name}</div>
              </div>
              <div className="pt-2 border-t border-line space-y-1">
                <div className="text-[11px] text-ink-muted">
                  Code of Conduct Signed: {selectedUser.conduct_signed_at ? '✓ Recorded' : '✗ Pending'}
                </div>
                <div className="text-[11px] text-ink-muted">
                  Safeguarding Orientation: {selectedUser.orientation_done_at ? '✓ Recorded' : '✗ Pending'}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex justify-end">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-lg bg-cream hover:bg-surface border border-line text-xs font-semibold text-ink"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: ADD USER ─────────────────────────────────────────────────── */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateUser}
            className="bg-surface rounded-card p-6 border border-line max-w-md w-full space-y-4 shadow-raised"
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="font-display font-bold text-lg text-primary-deep">Create User Account</h3>
              <button
                type="button"
                onClick={() => setIsAddUserModalOpen(false)}
                className="text-ink-muted hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-ink block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rohini Shinde"
                  value={newUserForm.full_name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, full_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-line bg-cream text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="font-semibold text-ink block mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. rohini.s@vatsalya.org"
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-line bg-cream text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-ink block mb-1">Role</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value as UserRole })}
                    className="w-full px-3 py-2 rounded-lg border border-line bg-cream text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="volunteer">Volunteer</option>
                    <option value="coordinator">Coordinator</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-ink block mb-1">Village</label>
                  <select
                    value={newUserForm.village_name}
                    onChange={(e) => setNewUserForm({ ...newUserForm, village_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-line bg-cream text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {villages.map((v) => (
                      <option key={v.id} value={v.name}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddUserModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-cream hover:bg-surface border border-line text-xs font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-bold"
              >
                Create Account
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── MODAL: ADD VILLAGE ──────────────────────────────────────────────── */}
      {isAddVillageModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateVillage}
            className="bg-surface rounded-card p-6 border border-line max-w-md w-full space-y-4 shadow-raised"
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="font-display font-bold text-lg text-primary-deep">Add Operational Village</h3>
              <button
                type="button"
                onClick={() => setIsAddVillageModalOpen(false)}
                className="text-ink-muted hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-ink block mb-1">Village / Settlement Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Shrirampur Sugar Camp"
                  value={newVillageForm.name}
                  onChange={(e) => setNewVillageForm({ ...newVillageForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-line bg-cream text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-ink block mb-1">Taluka / Block</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Shrirampur"
                    value={newVillageForm.block}
                    onChange={(e) => setNewVillageForm({ ...newVillageForm, block: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-line bg-cream text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="font-semibold text-ink block mb-1">District</label>
                  <input
                    type="text"
                    required
                    value={newVillageForm.district}
                    onChange={(e) => setNewVillageForm({ ...newVillageForm, district: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-line bg-cream text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-ink block mb-1">Corridor / Settlement Type</label>
                <select
                  value={newVillageForm.corridor_type}
                  onChange={(e) => setNewVillageForm({ ...newVillageForm, corridor_type: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-line bg-cream text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="Sugarcane Mill Corridor">Sugarcane Mill Corridor</option>
                  <option value="Brick Kiln Workers Camp">Brick Kiln Workers Camp</option>
                  <option value="Construction & Urban Settlement">Construction & Urban Settlement</option>
                  <option value="Tribal Belt Community">Tribal Belt Community</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddVillageModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-cream hover:bg-surface border border-line text-xs font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-bold"
              >
                Save Village
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
