import React from 'react';
import { Link } from 'react-router-dom';
import { Users, AlertCircle, CheckCircle, Clock } from 'lucide-react';

export const CoordinatorDashboardPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
            Coordinator Dashboard
          </h1>
          <p className="text-xs text-ink-muted">Assigned Village: Demo Village A • Last updated: Just now</p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/coord/volunteers"
            className="px-4 py-2 rounded-full border border-line bg-surface hover:bg-cream text-xs font-semibold text-ink transition-colors min-h-[40px] flex items-center gap-2"
          >
            <Clock className="w-3.5 h-3.5 text-accent-text" />
            <span>1 Volunteer Pending Approval</span>
          </Link>
        </div>
      </div>

      {/* 4-Week Performance Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface rounded-card p-5 border border-line shadow-card">
          <div className="text-xs text-ink-muted font-medium mb-1">Sessions Held (28 Days)</div>
          <div className="text-3xl font-display font-bold text-primary">24</div>
          <div className="text-xs text-success font-semibold mt-1 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>100% on schedule</span>
          </div>
        </div>

        <div className="bg-surface rounded-card p-5 border border-line shadow-card">
          <div className="text-xs text-ink-muted font-medium mb-1">Average Attendance</div>
          <div className="text-3xl font-display font-bold text-ink">88%</div>
          <div className="text-xs text-ink-muted mt-1">Across 2 teaching groups</div>
        </div>

        <div className="bg-surface rounded-card p-5 border border-line shadow-card">
          <div className="text-xs text-ink-muted font-medium mb-1">Active Enrolled Children</div>
          <div className="text-3xl font-display font-bold text-ink">12</div>
          <div className="text-xs text-mint text-primary font-semibold mt-1">All consents verified</div>
        </div>
      </div>

      {/* Groups Overview */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card">
        <h2 className="font-display font-semibold text-lg text-primary mb-4 flex items-center gap-2">
          <Users className="w-5 h-5" />
          <span>Village Groups Overview</span>
        </h2>

        <div className="divide-y divide-line">
          <div className="py-3 flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm text-ink">Morning Batch (Level 0-1)</div>
              <div className="text-xs text-ink-muted">Volunteer: Savitri • 6 Children • Language: Marathi</div>
            </div>
            <div className="text-right text-xs">
              <span className="font-bold text-success">92% Attendance</span>
              <div className="text-ink-muted">Last session: Yesterday</div>
            </div>
          </div>

          <div className="py-3 flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm text-ink">Afternoon Batch (Level 1-2)</div>
              <div className="text-xs text-ink-muted">Volunteer: Ramesh • 6 Children • Language: Marathi</div>
            </div>
            <div className="text-right text-xs">
              <span className="font-bold text-success">84% Attendance</span>
              <div className="text-ink-muted">Last session: 2 days ago</div>
            </div>
          </div>
        </div>
      </div>

      {/* Needs Attention Alert List */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card">
        <h2 className="font-display font-semibold text-lg text-danger mb-3 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-danger" />
          <span>Needs Attention</span>
        </h2>
        <div className="p-3 rounded-xl bg-peach/40 border border-accent/20 text-xs text-ink space-y-1">
          <p className="font-semibold text-accent-text">• Child Pooja (Alias A2) absent 2 consecutive sessions.</p>
          <p className="text-ink-muted">Recommended action: Check with caregiver during evening village walk.</p>
        </div>
      </div>
    </div>
  );
};
