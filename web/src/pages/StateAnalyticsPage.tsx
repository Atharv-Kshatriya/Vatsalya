import React, { useState } from 'react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import {
  TrendingUp,
  MapPin,
  Users,
  Award,
  Download,
  Filter,
  CheckCircle,
  Clock,
} from 'lucide-react';

interface DistrictMetric {
  district: string;
  inflow: number;
  outflow: number;
  activeChildren: number;
  activeVolunteers: number;
  continuityRate: number;
  primaryIndustry: string;
}

const DISTRICT_DATA: DistrictMetric[] = [
  {
    district: 'Kolhapur',
    inflow: 480,
    outflow: 45,
    activeChildren: 525,
    activeVolunteers: 24,
    continuityRate: 91.2,
    primaryIndustry: 'Sugarcane Mills & Camps',
  },
  {
    district: 'Beed',
    inflow: 35,
    outflow: 510,
    activeChildren: 340,
    activeVolunteers: 18,
    continuityRate: 84.5,
    primaryIndustry: 'Seasonal Farm Labour',
  },
  {
    district: 'Sangli',
    inflow: 320,
    outflow: 28,
    activeChildren: 348,
    activeVolunteers: 16,
    continuityRate: 89.0,
    primaryIndustry: 'Sugarcane Harvesters',
  },
  {
    district: 'Nashik',
    inflow: 210,
    outflow: 65,
    activeChildren: 275,
    activeVolunteers: 14,
    continuityRate: 86.8,
    primaryIndustry: 'Brick Kiln Settlements',
  },
  {
    district: 'Pune',
    inflow: 185,
    outflow: 40,
    activeChildren: 225,
    activeVolunteers: 12,
    continuityRate: 88.4,
    primaryIndustry: 'Urban Infrastructure / Kilns',
  },
  {
    district: 'Nandurbar',
    inflow: 20,
    outflow: 240,
    activeChildren: 160,
    activeVolunteers: 9,
    continuityRate: 82.1,
    primaryIndustry: 'Tribal Seasonal Migration',
  },
];

export const StateAnalyticsPage: React.FC = () => {
  const [selectedSeason, setSelectedSeason] = useState('2026-harvest');
  const [districtFilter, setDistrictFilter] = useState('all');

  const filteredDistricts = districtFilter === 'all'
    ? DISTRICT_DATA
    : DISTRICT_DATA.filter((d) => d.district.toLowerCase() === districtFilter.toLowerCase());

  const totalInflow = DISTRICT_DATA.reduce((acc, curr) => acc + curr.inflow, 0);
  const totalTracked = DISTRICT_DATA.reduce((acc, curr) => acc + curr.activeChildren, 0);
  const totalVolunteers = DISTRICT_DATA.reduce((acc, curr) => acc + curr.activeVolunteers, 0);
  const avgContinuity = (
    DISTRICT_DATA.reduce((acc, curr) => acc + curr.continuityRate, 0) / DISTRICT_DATA.length
  ).toFixed(1);

  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="container mx-auto max-w-6xl px-4 py-8 flex-1">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-sand">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-peach text-accent-text text-xs font-bold uppercase tracking-wider mb-2">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>State Analytics & Executive Overview</span>
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary-deep">
              Maharashtra Seasonal Migration & Learning Corridors
            </h1>
            <p className="text-ink-muted text-sm sm:text-base mt-1 max-w-2xl">
              Cross-taluka tracking of migrant child retention, FLN progress continuity, and field volunteer density across sugarcane belts and brick-kiln clusters.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="py-2.5 px-4 rounded-full border border-sand bg-white text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="2026-harvest">Season: 2026 Sugarcane Harvest (Oct - Mar)</option>
              <option value="2026-monsoon">Season: 2026 Kharif Return Migration</option>
              <option value="2025-annual">Annual 2025 Retrospective</option>
            </select>
            <button
              onClick={() => alert('Exporting Maharashtra Migrant Education Inflow Dataset (CSV)...')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-xs transition-colors shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export State Report</span>
            </button>
          </div>
        </div>

        {/* Top 4 Real-Time Impact KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-sand shadow-sm">
            <div className="flex items-center justify-between text-ink-muted text-xs font-bold uppercase tracking-wider mb-2">
              <span>Children Tracked</span>
              <Users className="w-4 h-4 text-primary" />
            </div>
            <div className="font-display font-bold text-3xl text-primary-deep">
              {totalTracked.toLocaleString()}
            </div>
            <p className="text-xs text-ink-muted mt-1">
              Active across <strong className="text-ink">14 talukas</strong> • {totalInflow} seasonal inflow
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-sand shadow-sm">
            <div className="flex items-center justify-between text-ink-muted text-xs font-bold uppercase tracking-wider mb-2">
              <span>Continuity Rate</span>
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-display font-bold text-3xl text-emerald-700">
              {avgContinuity}%
            </div>
            <p className="text-xs text-ink-muted mt-1">
              Maintained learning with zero classroom drop-out
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-sand shadow-sm">
            <div className="flex items-center justify-between text-ink-muted text-xs font-bold uppercase tracking-wider mb-2">
              <span>Avg Days to Re-Enroll</span>
              <Clock className="w-4 h-4 text-accent-text" />
            </div>
            <div className="font-display font-bold text-3xl text-accent-text">
              3.1 <span className="text-sm font-normal text-ink-muted">Days</span>
            </div>
            <p className="text-xs text-ink-muted mt-1">
              Reduced from <span className="line-through text-red-500">45+ days</span> baseline
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-sand shadow-sm">
            <div className="flex items-center justify-between text-ink-muted text-xs font-bold uppercase tracking-wider mb-2">
              <span>Active Field Volunteers</span>
              <Award className="w-4 h-4 text-primary" />
            </div>
            <div className="font-display font-bold text-3xl text-primary-deep">
              {totalVolunteers}
            </div>
            <p className="text-xs text-ink-muted mt-1">
              Vetted & trained in child safeguarding
            </p>
          </div>
        </div>

        {/* Migration Corridors Flow Visualizer */}
        <div className="bg-white rounded-2xl border border-sand p-6 shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display font-bold text-xl text-primary-deep flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                <span>Primary Migrant Corridors (Inflow vs Outflow)</span>
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Seasonal movement pathways between source districts and destination production hubs.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs text-ink-muted">
                <span className="w-3 h-3 rounded-full bg-primary" /> Outflow (Source)
              </span>
              <span className="flex items-center gap-1.5 text-xs text-ink-muted ml-3">
                <span className="w-3 h-3 rounded-full bg-emerald-500" /> Inflow (Destination)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Corridor 1 */}
            <div className="p-4 rounded-xl bg-cream/60 border border-sand hover:border-primary/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                  Corridor 1: Sugarcane Belt
                </span>
                <span className="text-xs font-bold text-primary">510 Children</span>
              </div>
              <h3 className="font-display font-bold text-base text-ink mb-1">
                Beed & Jalna → Kolhapur / Sangli
              </h3>
              <p className="text-xs text-ink-muted mb-3 leading-relaxed">
                Families harvest sugarcane across 18 cooperative sugar factories. Daily volunteer sessions run inside farm camp clusters.
              </p>
              <div className="w-full bg-sand h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full rounded-full" style={{ width: '91%' }} />
              </div>
              <div className="flex justify-between text-[11px] text-ink-muted mt-1.5 font-medium">
                <span>Continuity Rate</span>
                <span className="text-emerald-700 font-bold">91.2%</span>
              </div>
            </div>

            {/* Corridor 2 */}
            <div className="p-4 rounded-xl bg-cream/60 border border-sand hover:border-primary/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-red-100 text-red-800">
                  Corridor 2: Brick Kiln Cluster
                </span>
                <span className="text-xs font-bold text-primary">275 Children</span>
              </div>
              <h3 className="font-display font-bold text-base text-ink mb-1">
                Nandurbar & Dhule → Nashik / Thane
              </h3>
              <p className="text-xs text-ink-muted mb-3 leading-relaxed">
                Tribal families work at seasonal kiln sites from November to May. Portable teaching kits and slate-based lessons active.
              </p>
              <div className="w-full bg-sand h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full rounded-full" style={{ width: '86%' }} />
              </div>
              <div className="flex justify-between text-[11px] text-ink-muted mt-1.5 font-medium">
                <span>Continuity Rate</span>
                <span className="text-emerald-700 font-bold">86.8%</span>
              </div>
            </div>

            {/* Corridor 3 */}
            <div className="p-4 rounded-xl bg-cream/60 border border-sand hover:border-primary/40 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  Corridor 3: Construction & Metro
                </span>
                <span className="text-xs font-bold text-primary">225 Children</span>
              </div>
              <h3 className="font-display font-bold text-base text-ink mb-1">
                Parbhani & Osmanabad → Pune Outer
              </h3>
              <p className="text-xs text-ink-muted mb-3 leading-relaxed">
                Labour camps along highway expansion and construction colonies. Evening and early morning learning groups.
              </p>
              <div className="w-full bg-sand h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full rounded-full" style={{ width: '88%' }} />
              </div>
              <div className="flex justify-between text-[11px] text-ink-muted mt-1.5 font-medium">
                <span>Continuity Rate</span>
                <span className="text-emerald-700 font-bold">88.4%</span>
              </div>
            </div>
          </div>
        </div>

        {/* District-by-District Inflow Matrix */}
        <div className="bg-white rounded-2xl border border-sand p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display font-bold text-xl text-primary-deep">
                District Educational Operations Matrix
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Frontline volunteer coverage and retention figures by administrative district.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-ink-muted" />
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="py-1.5 px-3 rounded-lg border border-sand text-xs text-ink bg-white focus:outline-none"
              >
                <option value="all">All Districts</option>
                <option value="Kolhapur">Kolhapur</option>
                <option value="Beed">Beed</option>
                <option value="Sangli">Sangli</option>
                <option value="Nashik">Nashik</option>
                <option value="Pune">Pune</option>
                <option value="Nandurbar">Nandurbar</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sand/40 border-b border-sand text-ink uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">District</th>
                  <th className="py-3 px-4">Primary Seasonal Sector</th>
                  <th className="py-3 px-4 text-center">Seasonal Inflow</th>
                  <th className="py-3 px-4 text-center">Seasonal Outflow</th>
                  <th className="py-3 px-4 text-center">Tracked Children</th>
                  <th className="py-3 px-4 text-center">Field Volunteers</th>
                  <th className="py-3 px-4 text-right">Continuity %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/50">
                {filteredDistricts.map((d) => (
                  <tr key={d.district} className="hover:bg-cream/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-ink">
                      {d.district}
                    </td>
                    <td className="py-3.5 px-4 text-ink-muted">
                      {d.primaryIndustry}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-emerald-700">
                      +{d.inflow}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-amber-700">
                      -{d.outflow}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-ink">
                      {d.activeChildren}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-ink-muted">
                      {d.activeVolunteers}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="inline-block px-2.5 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {d.continuityRate}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
