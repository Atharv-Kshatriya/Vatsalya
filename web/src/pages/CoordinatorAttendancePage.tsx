import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DEMO_VOLUNTEERS } from '../lib/demoData';
import {
  Calendar, Check, X, Users, ArrowLeft, Clock,
  CheckCircle2, Download, Save, Award,
  Coffee, Briefcase, FileSpreadsheet,
} from 'lucide-react';

interface VolunteerAttendanceRecord {
  volunteerId: string;
  status: 'present' | 'on_leave' | 'absent';
  hoursLogged: number;
  sessionNotes: string;
}

export const CoordinatorAttendancePage: React.FC = () => {

  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [selectedVillage, setSelectedVillage] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'daily' | 'timesheet'>('daily');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  // Active volunteers list
  const activeVolunteers = useMemo(() => {
    return DEMO_VOLUNTEERS.filter((v) => v.status === 'active');
  }, []);

  // Map of volunteerId -> Record
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, VolunteerAttendanceRecord>>(() => {
    const initial: Record<string, VolunteerAttendanceRecord> = {};
    activeVolunteers.forEach((v, idx) => {
      initial[v.id] = {
        volunteerId: v.id,
        status: idx === 0 ? 'present' : 'present',
        hoursLogged: 1.5,
        sessionNotes: idx === 0 ? 'Grade 1 Reading & Phonics session' : 'Maths counting & object grouping',
      };
    });
    return initial;
  });

  // Filtered volunteers
  const filteredVolunteers = useMemo(() => {
    return activeVolunteers.filter((v) => {
      if (selectedVillage !== 'all' && v.village_name !== selectedVillage) return false;
      return true;
    });
  }, [activeVolunteers, selectedVillage]);

  // Statistics
  const totalVolunteers = filteredVolunteers.length;
  const presentCount = filteredVolunteers.filter((v) => attendanceRecords[v.id]?.status === 'present').length;
  const onLeaveCount = filteredVolunteers.filter((v) => attendanceRecords[v.id]?.status === 'on_leave').length;
  const absentCount = totalVolunteers - presentCount - onLeaveCount;
  const totalHours = filteredVolunteers.reduce((sum, v) => {
    const rec = attendanceRecords[v.id];
    return rec?.status === 'present' ? sum + (rec.hoursLogged || 0) : sum;
  }, 0);

  const setVolunteerStatus = (id: string, status: 'present' | 'on_leave' | 'absent') => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        volunteerId: id,
        status,
        hoursLogged: status === 'present' ? prev[id]?.hoursLogged || 1.5 : 0,
      },
    }));
    setSavedSuccess(false);
  };

  const updateHours = (id: string, hours: number) => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        hoursLogged: hours,
      },
    }));
    setSavedSuccess(false);
  };

  const updateNotes = (id: string, notes: string) => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        sessionNotes: notes,
      },
    }));
    setSavedSuccess(false);
  };

  const markAllPresent = () => {
    const updated = { ...attendanceRecords };
    filteredVolunteers.forEach((v) => {
      updated[v.id] = {
        volunteerId: v.id,
        status: 'present',
        hoursLogged: 1.5,
        sessionNotes: updated[v.id]?.sessionNotes || 'Daily learning session conducted',
      };
    });
    setAttendanceRecords(updated);
    setSavedSuccess(false);
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setSavedSuccess(true);
    setSaving(false);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  const shiftDate = (deltaDays: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + deltaDays);
    setSelectedDate(current.toISOString().split('T')[0]);
    setSavedSuccess(false);
  };

  const exportTimesheetCSV = () => {
    const headers = ['Volunteer Name', 'Email', 'Village', 'Date', 'Attendance Status', 'Hours Logged', 'Topic / Notes'];
    const rows = filteredVolunteers.map((v) => {
      const rec = attendanceRecords[v.id];
      return [
        v.full_name,
        v.email,
        v.village_name,
        selectedDate,
        rec?.status || 'present',
        rec?.status === 'present' ? rec.hoursLogged : 0,
        rec?.sessionNotes || '',
      ];
    });
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.map((cell) => `"${cell}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `volunteer-timesheet-${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/coord"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Coordinator Dashboard</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('daily')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'daily'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-surface border border-line text-ink-muted hover:text-ink'
            }`}
          >
            Daily Duty Log
          </button>
          <button
            onClick={() => setActiveTab('timesheet')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'timesheet'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-surface border border-line text-ink-muted hover:text-ink'
            }`}
          >
            Monthly Timesheet
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-mint text-primary font-bold uppercase tracking-wider">
              Coordinator Portal
            </span>
            <span className="text-xs text-ink-muted">Volunteer Management & Audit</span>
          </div>
          <h1 className="font-display font-bold text-2xl text-primary-deep">Volunteer Attendance & Duty Sheet</h1>
          <p className="text-xs text-ink-muted mt-1">
            Keep verified records of volunteer presence, track teaching session hours, and monitor field coverage.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={exportTimesheetCSV}
            className="px-3.5 py-2 rounded-xl border border-line bg-cream hover:bg-surface text-ink text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4 text-primary" />
            <span>Export Timesheet</span>
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving…' : 'Save Duty Log'}</span>
          </button>
        </div>
      </div>

      {/* Save Success Alert */}
      {savedSuccess && (
        <div className="p-3 rounded-xl bg-mint/60 border border-success/30 text-success text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Volunteer duty sheet saved and audited successfully!</span>
        </div>
      )}

      {/* Controls Bar */}
      <div className="bg-surface rounded-card p-4 border border-line shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Date Selector */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary shrink-0" />
            <button
              onClick={() => shiftDate(-1)}
              className="px-2 py-1 rounded bg-cream hover:bg-surface border border-line text-xs font-semibold"
            >
              ◀
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setSavedSuccess(false);
              }}
              className="px-3 py-1.5 rounded-lg border border-line bg-cream text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              onClick={() => shiftDate(1)}
              className="px-2 py-1 rounded bg-cream hover:bg-surface border border-line text-xs font-semibold"
            >
              ▶
            </button>
            <button
              onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
              className="px-2.5 py-1 rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary text-xs font-semibold"
            >
              Today
            </button>
          </div>

          {/* Village Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-ink-muted">Village:</span>
            <select
              value={selectedVillage}
              onChange={(e) => setSelectedVillage(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-line bg-cream text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Villages</option>
              <option value="Wangad Village">Wangad Village</option>
            </select>
          </div>
        </div>

        {/* Action bar */}
        <div className="flex items-center justify-between pt-2 border-t border-line text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={markAllPresent}
              className="px-2.5 py-1 rounded-md bg-mint hover:bg-mint/80 text-success text-[11px] font-bold flex items-center gap-1 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              Mark All Active On-Duty
            </button>
          </div>
          <span className="text-[11px] text-ink-muted">
            Managing <span className="font-semibold text-ink">{filteredVolunteers.length}</span> active field volunteers
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-surface rounded-card p-4 border border-line shadow-sm">
          <div className="text-xs text-ink-muted font-medium mb-1 flex items-center justify-between">
            <span>Assigned Volunteers</span>
            <Users className="w-3.5 h-3.5 text-primary" />
          </div>
          <div className="text-2xl font-display font-bold text-ink">{totalVolunteers}</div>
          <div className="text-[11px] text-ink-muted mt-0.5">Active & vetted in village</div>
        </div>

        <div className="bg-surface rounded-card p-4 border border-success/20 bg-mint/10 shadow-sm">
          <div className="text-xs text-success font-medium mb-1 flex items-center justify-between">
            <span>On Duty Today</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-success" />
          </div>
          <div className="text-2xl font-display font-bold text-success">{presentCount}</div>
          <div className="text-[11px] text-success/80 mt-0.5">Actively teaching sessions</div>
        </div>

        <div className="bg-surface rounded-card p-4 border border-accent/20 bg-peach/10 shadow-sm">
          <div className="text-xs text-accent-text font-medium mb-1 flex items-center justify-between">
            <span>On Leave / Absent</span>
            <Coffee className="w-3.5 h-3.5 text-accent-text" />
          </div>
          <div className="text-2xl font-display font-bold text-accent-text">{onLeaveCount + absentCount}</div>
          <div className="text-[11px] text-ink-muted mt-0.5">
            {onLeaveCount} planned leave, {absentCount} absent
          </div>
        </div>

        <div className="bg-surface rounded-card p-4 border border-line shadow-sm">
          <div className="text-xs text-ink-muted font-medium mb-1 flex items-center justify-between">
            <span>Total Hours Logged</span>
            <Clock className="w-3.5 h-3.5 text-primary" />
          </div>
          <div className="text-2xl font-display font-bold text-primary">{totalHours.toFixed(1)} hrs</div>
          <div className="text-[11px] text-ink-muted mt-0.5">Cumulative field service</div>
        </div>
      </div>

      {/* ── TAB 1: DAILY DUTY LOG ─────────────────────────────────────────── */}
      {activeTab === 'daily' && (
        <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-semibold text-lg text-primary-deep flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" />
              Daily Volunteer Duty Log
            </h2>
            <span className="text-xs text-ink-muted font-medium">
              Record Date: <span className="font-bold text-ink">{selectedDate}</span>
            </span>
          </div>

          <div className="divide-y divide-line">
            {filteredVolunteers.map((v) => {
              const rec = attendanceRecords[v.id] || {
                volunteerId: v.id,
                status: 'present',
                hoursLogged: 1.5,
                sessionNotes: '',
              };
              const isPresent = rec.status === 'present';
              const isOnLeave = rec.status === 'on_leave';
              const isAbsent = rec.status === 'absent';

              return (
                <div key={v.id} className="py-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {/* Volunteer info */}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-ink">{v.full_name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-mint text-success font-semibold">
                          Active Volunteer
                        </span>
                        <span className="text-xs text-ink-muted">• {v.village_name}</span>
                      </div>
                      <div className="text-xs text-ink-muted mt-0.5">
                        {v.email} • {v.sessions_held} sessions held this month • Conduct & Orientation verified ✓
                      </div>
                    </div>

                    {/* Status buttons */}
                    <div className="flex items-center gap-1.5 self-start sm:self-center">
                      <button
                        type="button"
                        onClick={() => setVolunteerStatus(v.id, 'present')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                          isPresent
                            ? 'bg-success text-white shadow-sm'
                            : 'bg-cream text-ink-muted hover:text-ink border border-line'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        On Duty
                      </button>
                      <button
                        type="button"
                        onClick={() => setVolunteerStatus(v.id, 'on_leave')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                          isOnLeave
                            ? 'bg-accent-text text-white shadow-sm'
                            : 'bg-cream text-ink-muted hover:text-ink border border-line'
                        }`}
                      >
                        <Coffee className="w-3.5 h-3.5" />
                        On Leave
                      </button>
                      <button
                        type="button"
                        onClick={() => setVolunteerStatus(v.id, 'absent')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                          isAbsent
                            ? 'bg-danger text-white shadow-sm'
                            : 'bg-cream text-ink-muted hover:text-ink border border-line'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                        Absent
                      </button>
                    </div>
                  </div>

                  {/* Hours and topic notes if on duty */}
                  {isPresent && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-cream/50 rounded-xl border border-line text-xs">
                      <div>
                        <label className="text-[11px] font-semibold text-ink-muted block mb-1">
                          Session Duration (Hours)
                        </label>
                        <div className="flex items-center gap-1.5">
                          {[1.0, 1.5, 2.0, 2.5].map((h) => (
                            <button
                              key={h}
                              type="button"
                              onClick={() => updateHours(v.id, h)}
                              className={`px-2 py-1 rounded border text-xs font-semibold ${
                                rec.hoursLogged === h
                                  ? 'bg-primary text-white border-primary shadow-xs'
                                  : 'bg-surface border-line text-ink hover:bg-cream'
                              }`}
                            >
                              {h}h
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-semibold text-ink-muted block mb-1">
                          Curriculum Topic / Field Activity Log
                        </label>
                        <input
                          type="text"
                          value={rec.sessionNotes || ''}
                          onChange={(e) => updateNotes(v.id, e.target.value)}
                          placeholder="e.g. Marathi phonics, counting game, guardian outreach…"
                          className="w-full px-3 py-1.5 rounded-lg border border-line bg-surface text-xs text-ink focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer Save Action */}
          <div className="pt-4 border-t border-line flex items-center justify-between">
            <span className="text-xs text-ink-muted">
              Coordinator audit logs are time-stamped and preserved for funding & NGO reporting.
            </span>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-md flex items-center gap-2 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving…' : 'Save Volunteer Duty Sheet'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ── TAB 2: MONTHLY TIMESHEET ───────────────────────────────────────── */}
      {activeTab === 'timesheet' && (
        <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="font-display font-semibold text-lg text-primary-deep flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-primary" />
                Volunteer Field Timesheet — October 2026
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Monthly verified presence and accumulated volunteer service hours.
              </p>
            </div>
            <button
              onClick={exportTimesheetCSV}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" /> Download Log
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-line text-ink-muted">
                  <th className="text-left pb-3 font-semibold">Volunteer Name</th>
                  <th className="text-left pb-3 font-semibold">Village</th>
                  <th className="text-center pb-3 font-semibold">Sessions Held</th>
                  <th className="text-center pb-3 font-semibold">Total Hours</th>
                  <th className="text-center pb-3 font-semibold">Consistency Rating</th>
                  <th className="text-right pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredVolunteers.map((v) => {
                  const estHours = (v.sessions_held * 1.5).toFixed(1);
                  return (
                    <tr key={v.id} className="hover:bg-cream/40 transition-colors">
                      <td className="py-3.5 font-medium text-ink">
                        <div>{v.full_name}</div>
                        <div className="text-[10px] text-ink-muted">{v.email}</div>
                      </td>
                      <td className="py-3.5 text-ink-muted">{v.village_name}</td>
                      <td className="py-3.5 text-center font-bold text-ink">{v.sessions_held}</td>
                      <td className="py-3.5 text-center font-bold text-primary">{estHours} hrs</td>
                      <td className="py-3.5 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-mint text-success font-semibold text-[11px]">
                          <Award className="w-3 h-3" /> 100% Reliable
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <span className="px-2 py-0.5 rounded-full bg-mint text-success font-bold text-[10px]">
                          ACTIVE
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
