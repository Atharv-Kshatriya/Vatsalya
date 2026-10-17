import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  MapPin,
  Download,
  Users,
  Calendar,
  Layers,
  Filter,
} from 'lucide-react';

export const DistrictAnalyticsPage: React.FC = () => {
  const [selectedTaluka, setSelectedTaluka] = useState('all');
  const [downloaded, setDownloaded] = useState(false);

  const talukas = [
    { name: 'All Ahmednagar Corridors', id: 'all', activeChildren: 142, sessionsHeld: 284, attendanceRate: '89%' },
    { name: 'Rahata Taluka (Kiln Sites)', id: 'rahata', activeChildren: 48, sessionsHeld: 96, attendanceRate: '91%' },
    { name: 'Kopargaon Taluka (Sugar Mills)', id: 'kopargaon', activeChildren: 52, sessionsHeld: 104, attendanceRate: '87%' },
    { name: 'Sangamner Taluka (Camps)', id: 'sangamner', activeChildren: 24, sessionsHeld: 48, attendanceRate: '88%' },
    { name: 'Shrirampur Taluka', id: 'shrirampur', activeChildren: 18, sessionsHeld: 36, attendanceRate: '90%' },
  ];

  const currentTaluka = talukas.find((t) => t.id === selectedTaluka) || talukas[0];

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'District,Taluka,Settlement_Type,Active_Children,Attendance_Pct,Reading_L1_Plus_Pct,Maths_L1_Plus_Pct,Migrated_In_Quarter\n' +
      'Ahmednagar,Rahata,Brick Kiln,48,91%,78%,82%,14\n' +
      'Ahmednagar,Kopargaon,Sugar Mill,52,87%,72%,75%,19\n' +
      'Ahmednagar,Sangamner,Seasonal Camp,24,88%,69%,71%,8\n' +
      'Ahmednagar,Shrirampur,Seasonal Camp,18,90%,74%,76%,6\n';

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VATSALYA_DEO_Report_Ahmednagar_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-1.5">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>District Education & Migration Intelligence</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
            Ahmednagar District Cohort Analytics
          </h1>
          <p className="text-xs text-ink-muted">
            Aggregated, privacy-safe learning data across 4 Talukas • Updated today
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-surface border border-line rounded-xl text-xs">
            <Filter className="w-3.5 h-3.5 text-primary" />
            <select
              value={selectedTaluka}
              onChange={(e) => setSelectedTaluka(e.target.value)}
              className="bg-transparent text-xs font-semibold text-ink focus:outline-none"
            >
              {talukas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            <span>{downloaded ? 'Downloaded!' : 'Export DEO / UDISE+ Format'}</span>
          </button>
        </div>
      </div>

      {/* High-Level District KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface rounded-card p-5 border border-line shadow-card">
          <div className="text-xs text-ink-muted font-medium mb-1 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-primary" />
            <span>Active Migrant Children</span>
          </div>
          <div className="text-3xl font-display font-bold text-primary-deep">{currentTaluka.activeChildren}</div>
          <div className="text-xs text-mint font-semibold text-primary mt-1">100% with verified consent</div>
        </div>

        <div className="bg-surface rounded-card p-5 border border-line shadow-card">
          <div className="text-xs text-ink-muted font-medium mb-1 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-info" />
            <span>Sessions Conducted</span>
          </div>
          <div className="text-3xl font-display font-bold text-ink">{currentTaluka.sessionsHeld}</div>
          <div className="text-xs text-success font-semibold mt-1">94% volunteer continuity</div>
        </div>

        <div className="bg-surface rounded-card p-5 border border-line shadow-card">
          <div className="text-xs text-ink-muted font-medium mb-1 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-accent" />
            <span>Avg Attendance Rate</span>
          </div>
          <div className="text-3xl font-display font-bold text-ink">{currentTaluka.attendanceRate}</div>
          <div className="text-xs text-ink-muted mt-1">+6% over last seasonal cycle</div>
        </div>

        <div className="bg-surface rounded-card p-5 border border-line shadow-card">
          <div className="text-xs text-ink-muted font-medium mb-1 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-purple-600" />
            <span>Digital Migration Transfers</span>
          </div>
          <div className="text-3xl font-display font-bold text-ink">47</div>
          <div className="text-xs text-purple-600 font-semibold mt-1">Zero learning days lost</div>
        </div>
      </div>

      {/* Migration Corridor Flows */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-primary-deep flex items-center gap-2">
            <MapPin className="w-5 h-5 text-accent-text" />
            <span>Active Seasonal Migration Corridors (Maharashtra)</span>
          </h2>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-peach text-accent-text">
            October Harvest Surge
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-4 rounded-xl bg-cream/70 border border-line space-y-2">
            <div className="font-bold text-ink flex items-center justify-between">
              <span>Beed / Jalna → Rahata</span>
              <span className="text-accent-text font-bold">24 Children</span>
            </div>
            <p className="text-ink-muted text-[11px] leading-relaxed">
              Family movement towards north brick kiln settlements. 100% of children received with active Learning Passports.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-cream/70 border border-line space-y-2">
            <div className="font-bold text-ink flex items-center justify-between">
              <span>Nanded → Kopargaon</span>
              <span className="text-accent-text font-bold">19 Children</span>
            </div>
            <p className="text-ink-muted text-[11px] leading-relaxed">
              Cane cutting workforce arrival at Godavari sugar belt. Groups operational on 6-day morning schedule.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-cream/70 border border-line space-y-2">
            <div className="font-bold text-ink flex items-center justify-between">
              <span>Nashik → Sangamner</span>
              <span className="text-accent-text font-bold">14 Children</span>
            </div>
            <p className="text-ink-muted text-[11px] leading-relaxed">
              Tomato/horticulture seasonal cycle. Volunteer team deployed with slate-based card kits.
            </p>
          </div>
        </div>
      </div>

      {/* Foundational Learning Mastery Heatmap */}
      <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
        <h2 className="font-display font-bold text-lg text-primary-deep">
          Foundational Literacy & Numeracy (FLN) Skill Mastery
        </h2>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs font-bold text-ink mb-1">
              <span>Reading L0: Letter Sound Recognition (R0-01 to R0-04)</span>
              <span className="text-primary font-bold">92% Mastered</span>
            </div>
            <div className="w-full h-3 bg-cream rounded-full overflow-hidden flex">
              <div className="h-full bg-primary" style={{ width: '92%' }} />
              <div className="h-full bg-accent" style={{ width: '6%' }} />
              <div className="h-full bg-danger/40" style={{ width: '2%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-ink mb-1">
              <span>Reading L1: Simple 2-3 Letter Word Blends (R1-01 to R1-04)</span>
              <span className="text-primary font-bold">78% Mastered</span>
            </div>
            <div className="w-full h-3 bg-cream rounded-full overflow-hidden flex">
              <div className="h-full bg-primary" style={{ width: '78%' }} />
              <div className="h-full bg-accent" style={{ width: '16%' }} />
              <div className="h-full bg-danger/40" style={{ width: '6%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-ink mb-1">
              <span>Maths L0: Counting 1-9 & 1-to-1 Correspondence (M0-01 to M0-04)</span>
              <span className="text-primary font-bold">88% Mastered</span>
            </div>
            <div className="w-full h-3 bg-cream rounded-full overflow-hidden flex">
              <div className="h-full bg-primary" style={{ width: '88%' }} />
              <div className="h-full bg-accent" style={{ width: '9%' }} />
              <div className="h-full bg-danger/40" style={{ width: '3%' }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-ink mb-1">
              <span>Maths L1: Bundles of 10 & Place Value to 99 (M1-01 to M1-04)</span>
              <span className="text-primary font-bold">69% Mastered</span>
            </div>
            <div className="w-full h-3 bg-cream rounded-full overflow-hidden flex">
              <div className="h-full bg-primary" style={{ width: '69%' }} />
              <div className="h-full bg-accent" style={{ width: '22%' }} />
              <div className="h-full bg-danger/40" style={{ width: '9%' }} />
            </div>
          </div>

          <div className="flex items-center gap-6 pt-2 text-[11px] text-ink-muted font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-primary" /> Got it (Mastered)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-accent" /> Practising
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-danger/40" /> Needs Support
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
