import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DEMO_CHILDREN, DEMO_GROUPS } from '../lib/demoData';
import { enqueue } from '../lib/outbox';
import {
  Calendar, Check, X, Users, Search, ArrowLeft,
  CheckCircle2, XCircle, Download, Save,
  AlertCircle, History, Sparkles, CheckCheck,
} from 'lucide-react';

export const ChildrenAttendancePage: React.FC = () => {

  // State
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'sheet' | 'register'>('sheet');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  // Map of childId -> boolean (true: present, false: absent)
  const [attendance, setAttendance] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    DEMO_CHILDREN.forEach((c) => {
      // Default to their historical pattern
      initial[c.id] = c.attendance_rate >= 70;
    });
    return initial;
  });

  // Map of childId -> absence reason
  const [absenceReasons, setAbsenceReasons] = useState<Record<string, string>>({
    'child-0005': 'Helping family during sugarcane harvesting',
  });

  // Filtered children
  const filteredChildren = useMemo(() => {
    return DEMO_CHILDREN.filter((c) => {
      if (selectedGroupId !== 'all' && c.group_id !== selectedGroupId) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          c.first_name.toLowerCase().includes(q) ||
          c.case_code.toLowerCase().includes(q) ||
          c.group_name.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedGroupId, searchQuery]);

  // Calculations
  const totalCount = filteredChildren.length;
  const presentCount = filteredChildren.filter((c) => attendance[c.id] === true).length;
  const absentCount = totalCount - presentCount;
  const ratePct = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  // Actions
  const toggleStatus = (id: string) => {
    setAttendance((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
    setSavedSuccess(false);
  };

  const markAll = (status: boolean) => {
    const updated = { ...attendance };
    filteredChildren.forEach((c) => {
      updated[c.id] = status;
    });
    setAttendance(updated);
    setSavedSuccess(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Enqueue attendance rows into Dexie outbox
      for (const child of filteredChildren) {
        await enqueue(
          'attendance',
          {
            session_id: `session-att-${selectedDate}-${child.group_id}`,
            child_id: child.id,
            present: !!attendance[child.id],
            date: selectedDate,
          },
          1
        );
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err) {
      console.warn('Failed to enqueue attendance:', err);
    } finally {
      setSaving(false);
    }
  };

  const shiftDate = (deltaDays: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + deltaDays);
    setSelectedDate(current.toISOString().split('T')[0]);
    setSavedSuccess(false);
  };

  const exportCSV = () => {
    const headers = ['Case Code', 'First Name', 'Group', 'Date', 'Status', 'Absence Reason', 'Overall Attendance %'];
    const rows = filteredChildren.map((c) => [
      c.case_code,
      c.first_name,
      c.group_name,
      selectedDate,
      attendance[c.id] ? 'Present' : 'Absent',
      absenceReasons[c.id] || '',
      `${c.attendance_rate}%`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.map((cell) => `"${cell}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `children-attendance-${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/app"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Today's Plan</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('sheet')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'sheet'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-surface border border-line text-ink-muted hover:text-ink'
            }`}
          >
            Roll Call Sheet
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'register'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-surface border border-line text-ink-muted hover:text-ink'
            }`}
          >
            Monthly Register
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-mint text-primary font-bold uppercase tracking-wider">
              Volunteer Register
            </span>
            <span className="text-xs text-ink-muted">Wangad Village • Sugarcane Corridor</span>
          </div>
          <h1 className="font-display font-bold text-2xl text-primary-deep">Children Attendance Sheet</h1>
          <p className="text-xs text-ink-muted mt-1">
            Mark daily student presence, record absence notes, and maintain reliable FLN attendance tracking.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={exportCSV}
            className="px-3.5 py-2 rounded-xl border border-line bg-cream hover:bg-surface text-ink text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4 text-primary" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving…' : 'Save Attendance'}</span>
          </button>
        </div>
      </div>

      {/* Save Success Alert */}
      {savedSuccess && (
        <div className="p-3 rounded-xl bg-mint/60 border border-success/30 text-success text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Attendance saved successfully to offline outbox! Syncing with server automatically.</span>
        </div>
      )}

      {/* Controls & Filter Bar */}
      <div className="bg-surface rounded-card p-4 border border-line shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Date controls */}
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

          {/* Group and Search */}
          <div className="flex items-center gap-2 flex-1 max-w-md justify-end">
            <select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-line bg-cream text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Groups ({DEMO_CHILDREN.length})</option>
              {DEMO_GROUPS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>

            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name or case code…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-line bg-cream text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {/* Quick bulk action bar */}
        <div className="flex items-center justify-between pt-2 border-t border-line text-xs">
          <div className="flex items-center gap-2">
            <span className="text-ink-muted">Quick Roll Call:</span>
            <button
              onClick={() => markAll(true)}
              className="px-2.5 py-1 rounded-md bg-mint hover:bg-mint/80 text-success text-[11px] font-bold flex items-center gap-1 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark All Present
            </button>
            <button
              onClick={() => markAll(false)}
              className="px-2.5 py-1 rounded-md bg-peach hover:bg-peach/80 text-accent-text text-[11px] font-bold flex items-center gap-1 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Mark All Absent
            </button>
          </div>
          <span className="text-[11px] text-ink-muted">
            Viewing <span className="font-semibold text-ink">{filteredChildren.length}</span> children
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-surface rounded-card p-4 border border-line shadow-sm">
          <div className="text-xs text-ink-muted font-medium mb-1 flex items-center justify-between">
            <span>Total Enrolled</span>
            <Users className="w-3.5 h-3.5 text-primary" />
          </div>
          <div className="text-2xl font-display font-bold text-ink">{totalCount}</div>
          <div className="text-[11px] text-ink-muted mt-0.5">Across current selection</div>
        </div>

        <div className="bg-surface rounded-card p-4 border border-success/20 bg-mint/10 shadow-sm">
          <div className="text-xs text-success font-medium mb-1 flex items-center justify-between">
            <span>Present Today</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-success" />
          </div>
          <div className="text-2xl font-display font-bold text-success">{presentCount}</div>
          <div className="text-[11px] text-success/80 mt-0.5">Checked in for session</div>
        </div>

        <div className="bg-surface rounded-card p-4 border border-accent/20 bg-peach/10 shadow-sm">
          <div className="text-xs text-accent-text font-medium mb-1 flex items-center justify-between">
            <span>Absent Today</span>
            <XCircle className="w-3.5 h-3.5 text-accent-text" />
          </div>
          <div className="text-2xl font-display font-bold text-accent-text">{absentCount}</div>
          <div className="text-[11px] text-ink-muted mt-0.5">Caregiver follow-up needed</div>
        </div>

        <div className="bg-surface rounded-card p-4 border border-line shadow-sm">
          <div className="text-xs text-ink-muted font-medium mb-1 flex items-center justify-between">
            <span>Attendance Rate</span>
            <Sparkles className="w-3.5 h-3.5 text-primary" />
          </div>
          <div className={`text-2xl font-display font-bold ${ratePct >= 80 ? 'text-success' : 'text-accent-text'}`}>
            {ratePct}%
          </div>
          <div className="text-[11px] text-ink-muted mt-0.5">Target: 80%+ consistency</div>
        </div>
      </div>

      {/* ── TAB 1: ROLL CALL SHEET ────────────────────────────────────────── */}
      {activeTab === 'sheet' && (
        <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-semibold text-lg text-primary-deep flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Daily Attendance Roster
            </h2>
            <span className="text-xs text-ink-muted font-medium">
              Date: <span className="font-bold text-ink">{selectedDate}</span>
            </span>
          </div>

          <div className="divide-y divide-line">
            {filteredChildren.map((child) => {
              const isPresent = !!attendance[child.id];
              return (
                <div
                  key={child.id}
                  className={`py-3.5 px-3 rounded-xl transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isPresent ? 'hover:bg-mint/20' : 'bg-peach/10 hover:bg-peach/20'
                  }`}
                >
                  {/* Left: Info */}
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleStatus(child.id)}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold transition-all shadow-sm shrink-0 ${
                        isPresent
                          ? 'bg-success text-white ring-2 ring-success/20'
                          : 'bg-danger text-white ring-2 ring-danger/20'
                      }`}
                      aria-label={`Toggle attendance for ${child.first_name}`}
                    >
                      {isPresent ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                    </button>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          to={`/app/children/${child.id}`}
                          className="font-bold text-sm text-ink hover:text-primary transition-colors"
                        >
                          {child.first_name}
                        </Link>
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-cream text-ink-muted font-semibold border border-line">
                          {child.case_code}
                        </span>
                        <span className="text-[11px] text-ink-muted">
                          (Age ~{new Date().getFullYear() - child.birth_year})
                        </span>
                      </div>
                      <div className="text-xs text-ink-muted mt-0.5">
                        Group: <span className="font-medium text-ink">{child.group_name}</span> • Lang: {child.home_language.toUpperCase()}
                      </div>

                      {/* Absence note input when absent */}
                      {!isPresent && (
                        <div className="mt-2 flex items-center gap-2 text-xs">
                          <AlertCircle className="w-3.5 h-3.5 text-accent-text shrink-0" />
                          <input
                            type="text"
                            placeholder="Add reason (e.g. farm harvest, illness, festival)…"
                            value={absenceReasons[child.id] || ''}
                            onChange={(e) =>
                              setAbsenceReasons((prev) => ({
                                ...prev,
                                [child.id]: e.target.value,
                              }))
                            }
                            className="px-2.5 py-1 rounded border border-line bg-surface text-xs text-ink w-full max-w-sm focus:outline-none focus:ring-1 focus:ring-primary"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Attendance Rate & Status Toggle */}
                  <div className="flex items-center gap-4 self-end sm:self-center">
                    <div className="text-right">
                      <div className="text-[11px] text-ink-muted">Historical</div>
                      <span
                        className={`text-xs font-bold ${
                          child.attendance_rate >= 80
                            ? 'text-success'
                            : child.attendance_rate >= 70
                            ? 'text-accent-text'
                            : 'text-danger'
                        }`}
                      >
                        {child.attendance_rate}% Rate
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAttendance((prev) => ({ ...prev, [child.id]: true }));
                          setSavedSuccess(false);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                          isPresent
                            ? 'bg-success text-white shadow-sm'
                            : 'bg-cream text-ink-muted hover:text-ink border border-line'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAttendance((prev) => ({ ...prev, [child.id]: false }));
                          setSavedSuccess(false);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                          !isPresent
                            ? 'bg-danger text-white shadow-sm'
                            : 'bg-cream text-ink-muted hover:text-ink border border-line'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                        Absent
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredChildren.length === 0 && (
            <div className="p-8 text-center text-ink-muted text-xs">
              No children found matching the filter.
            </div>
          )}

          {/* Footer Save Action */}
          <div className="pt-4 border-t border-line flex items-center justify-between">
            <span className="text-xs text-ink-muted">
              Auto-saves to local encrypted queue. Syncs immediately when connected.
            </span>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-md flex items-center gap-2 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving…' : 'Save Attendance Sheet'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ── TAB 2: MONTHLY REGISTER GRID ──────────────────────────────────── */}
      {activeTab === 'register' && (
        <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="font-display font-semibold text-lg text-primary-deep flex items-center gap-2">
                <History className="w-5 h-5 text-primary" />
                Monthly Attendance Register — October 2026
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Overview of recent session attendance across enrolled students.
              </p>
            </div>
            <button
              onClick={exportCSV}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" /> Download Register
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-line text-ink-muted">
                  <th className="text-left pb-3 font-semibold w-40">Child (Alias)</th>
                  <th className="text-left pb-3 font-semibold">Group</th>
                  {['10 Oct', '12 Oct', '13 Oct', '14 Oct', '15 Oct', '16 Oct', 'Today'].map((d) => (
                    <th key={d} className="text-center pb-3 font-semibold px-2">
                      {d}
                    </th>
                  ))}
                  <th className="text-right pb-3 font-semibold">Monthly %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredChildren.map((child, idx) => {
                  // Synthetic pattern based on their attendance rate
                  const historyFlags = [
                    true,
                    idx % 3 !== 0,
                    idx % 4 !== 0,
                    child.attendance_rate >= 80,
                    true,
                    child.attendance_rate >= 70,
                    attendance[child.id] ?? true,
                  ];

                  return (
                    <tr key={child.id} className="hover:bg-cream/40 transition-colors">
                      <td className="py-3 font-medium text-ink">
                        <Link to={`/app/children/${child.id}`} className="hover:text-primary">
                          {child.first_name}
                        </Link>
                        <div className="text-[10px] text-ink-muted font-mono">{child.case_code}</div>
                      </td>
                      <td className="py-3 text-ink-muted">{child.group_name.split(' ')[0]}</td>
                      {historyFlags.map((present, i) => (
                        <td key={i} className="py-3 text-center px-2">
                          <span
                            className={`inline-block w-5 h-5 rounded-full text-[10px] font-bold leading-5 ${
                              present ? 'bg-mint text-success' : 'bg-peach text-danger'
                            }`}
                          >
                            {present ? 'P' : 'A'}
                          </span>
                        </td>
                      ))}
                      <td className="py-3 text-right font-bold text-primary">
                        {child.attendance_rate}%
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
