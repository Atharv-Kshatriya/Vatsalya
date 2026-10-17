import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { DEMO_CHILDREN, DEMO_VOLUNTEERS, DEMO_GROUPS, DEMO_URGENT_CONCERNS } from '../lib/demoData';
import {
  Users, AlertCircle, CheckCircle, Clock, ShieldAlert,
  LayoutDashboard, BarChart3, UserCheck, UserX, TrendingUp,
  BookOpen, AlertTriangle,
} from 'lucide-react';

export const CoordinatorDashboardPage: React.FC = () => {
  const { profile } = useAuth();
  const coordinatorName = profile?.full_name?.split(' ')[0] || 'Deepa';

  const activeVolunteers = DEMO_VOLUNTEERS.filter((v) => v.status === 'active');
  const pendingVolunteers = DEMO_VOLUNTEERS.filter((v) => v.status === 'pending');
  const activeChildren = DEMO_CHILDREN.filter((c) => c.status === 'active');
  const lowAttendance = DEMO_CHILDREN.filter((c) => c.attendance_rate < 70);
  const openConcerns = DEMO_URGENT_CONCERNS.filter((c) => c.status === 'open');

  const avgAttendance = Math.round(
    DEMO_CHILDREN.reduce((sum, c) => sum + c.attendance_rate, 0) / DEMO_CHILDREN.length
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
            Namaste, {coordinatorName} 🙏
          </h1>
          <p className="text-xs text-ink-muted">Coordinator Portal • Wangad Village • Live System State</p>
        </div>

        {/* Section Navigation */}
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/coord" className="px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-bold shadow-sm flex items-center gap-1.5 min-h-[40px]">
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </Link>
          <Link to="/coord/groups" className="px-3.5 py-2 rounded-xl border border-line bg-surface hover:bg-cream text-xs font-semibold text-ink flex items-center gap-1.5 min-h-[40px]">
            <Users className="w-3.5 h-3.5 text-primary" />
            <span>Groups</span>
          </Link>
          <Link to="/coord/volunteers" className="px-3.5 py-2 rounded-xl border border-line bg-surface hover:bg-cream text-xs font-semibold text-ink flex items-center gap-1.5 min-h-[40px]">
            <Clock className="w-3.5 h-3.5 text-accent-text" />
            <span>Volunteers</span>
          </Link>
          <Link to="/coord/analytics" className="px-3.5 py-2 rounded-xl border border-primary/30 bg-mint hover:bg-mint/80 text-xs font-bold text-primary flex items-center gap-1.5 min-h-[40px]">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Analytics</span>
          </Link>
          {profile?.safeguarding_lead && (
            <Link to="/coord/urgent" className="px-3.5 py-2 rounded-xl border border-danger/30 bg-danger/10 hover:bg-danger/20 text-xs font-bold text-danger flex items-center gap-1.5 min-h-[40px]">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Urgent {openConcerns.length > 0 && <span className="ml-0.5">({openConcerns.length})</span>}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Pending Volunteers Alert */}
      {pendingVolunteers.length > 0 && (
        <div className="bg-peach/30 border border-accent/30 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-accent-text shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-accent-text mb-0.5">
              {pendingVolunteers.length} volunteer{pendingVolunteers.length > 1 ? 's' : ''} awaiting approval
            </p>
            <p className="text-xs text-ink-muted">
              {pendingVolunteers.map((v) => v.full_name).join(', ')} — verify conduct form & orientation before activating.
            </p>
            <Link to="/coord/volunteers" className="text-xs font-bold text-primary underline mt-1 inline-block">
              Review applications →
            </Link>
          </div>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-surface rounded-card p-5 border border-line shadow-card">
          <div className="text-xs text-ink-muted font-medium mb-1">Active Children</div>
          <div className="text-3xl font-display font-bold text-primary">{activeChildren.length}</div>
          <div className="text-xs text-success font-semibold mt-1 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>All consents verified</span>
          </div>
        </div>

        <div className="bg-surface rounded-card p-5 border border-line shadow-card">
          <div className="text-xs text-ink-muted font-medium mb-1">Avg Attendance</div>
          <div className={`text-3xl font-display font-bold ${avgAttendance >= 80 ? 'text-success' : 'text-accent-text'}`}>{avgAttendance}%</div>
          <div className="text-xs text-ink-muted mt-1">Across {DEMO_GROUPS.length} groups</div>
        </div>

        <div className="bg-surface rounded-card p-5 border border-line shadow-card">
          <div className="text-xs text-ink-muted font-medium mb-1">Active Volunteers</div>
          <div className="text-3xl font-display font-bold text-ink">{activeVolunteers.length}</div>
          <div className="text-xs text-ink-muted mt-1">{pendingVolunteers.length} pending approval</div>
        </div>

        <div className="bg-surface rounded-card p-5 border border-line shadow-card">
          <div className="text-xs text-ink-muted font-medium mb-1">Sessions (28 Days)</div>
          <div className="text-3xl font-display font-bold text-ink">24</div>
          <div className="text-xs text-success font-semibold mt-1 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>100% on schedule</span>
          </div>
        </div>
      </div>

      {/* Groups Overview */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card">
        <h2 className="font-display font-semibold text-lg text-primary mb-4 flex items-center gap-2">
          <Users className="w-5 h-5" />
          <span>Village Groups Overview</span>
        </h2>
        <div className="divide-y divide-line">
          {DEMO_GROUPS.map((group) => (
            <div key={group.id} className="py-4 flex items-center justify-between">
              <div>
                <div className="font-semibold text-sm text-ink">{group.name}</div>
                <div className="text-xs text-ink-muted mt-0.5">
                  Volunteer: {group.volunteer_name} • {group.children_count} children • {group.session_minutes} min • Language: {group.language.toUpperCase()}
                </div>
              </div>
              <div className="text-right text-xs">
                <span className={`font-bold ${group.attendance_avg >= 80 ? 'text-success' : 'text-accent-text'}`}>
                  {group.attendance_avg}% Attendance
                </span>
                <div className="text-ink-muted">Last: {new Date(group.last_session).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Child Progress Summary */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card">
        <h2 className="font-display font-semibold text-lg text-primary mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          <span>Child Progress Overview</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-ink-muted border-b border-line">
                <th className="text-left pb-3 font-semibold">Child (Alias)</th>
                <th className="text-left pb-3 font-semibold">Group</th>
                <th className="text-center pb-3 font-semibold flex items-center gap-1 justify-center">
                  <BookOpen className="w-3 h-3" /> Reading
                </th>
                <th className="text-center pb-3 font-semibold">Maths</th>
                <th className="text-right pb-3 font-semibold">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {DEMO_CHILDREN.map((child) => (
                <tr key={child.id}>
                  <td className="py-2.5 font-medium text-ink pr-4">{child.first_name}</td>
                  <td className="py-2.5 text-ink-muted">{child.group_name.split('(')[0].trim()}</td>
                  <td className="py-2.5 text-center">
                    <span className={`px-2 py-0.5 rounded-full font-semibold ${child.reading_level >= 2 ? 'bg-mint text-success' : child.reading_level === 1 ? 'bg-peach text-accent-text' : 'bg-cream text-ink-muted'}`}>
                      L{child.reading_level}
                    </span>
                  </td>
                  <td className="py-2.5 text-center">
                    <span className={`px-2 py-0.5 rounded-full font-semibold ${child.maths_level >= 2 ? 'bg-mint text-success' : child.maths_level === 1 ? 'bg-peach text-accent-text' : 'bg-cream text-ink-muted'}`}>
                      L{child.maths_level}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <span className={`font-bold ${child.attendance_rate >= 80 ? 'text-success' : child.attendance_rate >= 70 ? 'text-accent-text' : 'text-danger'}`}>
                      {child.attendance_rate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Needs Attention */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card">
        <h2 className="font-display font-semibold text-lg text-danger mb-3 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-danger" />
          <span>Needs Attention</span>
        </h2>
        {lowAttendance.length === 0 ? (
          <div className="p-3 rounded-xl bg-mint/30 border border-primary/10 text-xs text-success font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4" /> All children have attendance above 70%. Great work!
          </div>
        ) : (
          <div className="space-y-2">
            {lowAttendance.map((child) => (
              <div key={child.id} className="p-3 rounded-xl bg-peach/40 border border-accent/20 text-xs text-ink">
                <p className="font-semibold text-accent-text">• {child.first_name} — {child.attendance_rate}% attendance this month.</p>
                <p className="text-ink-muted mt-0.5">Recommended: Coordinate with volunteer {child.group_name.includes('Morning') ? 'Savitri' : 'Ramesh'} to check with caregiver during village walk.</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Volunteer Status Cards */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card">
        <h2 className="font-display font-semibold text-lg text-primary mb-4 flex items-center gap-2">
          <Users className="w-5 h-5" />
          <span>Volunteer Roster</span>
        </h2>
        <div className="divide-y divide-line">
          {DEMO_VOLUNTEERS.map((v) => (
            <div key={v.id} className="py-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-sm text-ink flex items-center gap-2">
                  {v.full_name}
                  {v.status === 'active' ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-mint text-success font-bold flex items-center gap-1">
                      <UserCheck className="w-3 h-3" /> Active
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-peach text-accent-text font-bold flex items-center gap-1">
                      <UserX className="w-3 h-3" /> Pending
                    </span>
                  )}
                </div>
                <div className="text-xs text-ink-muted mt-0.5">{v.email} • {v.sessions_held} sessions held</div>
              </div>
              {v.status === 'pending' && (
                <Link to="/coord/volunteers" className="text-xs font-bold text-primary bg-mint px-3 py-1.5 rounded-full hover:bg-mint/80 transition-colors">
                  Review →
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
