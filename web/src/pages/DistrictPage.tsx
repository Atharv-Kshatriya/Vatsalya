import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import {
  Landmark,
  TrendingUp,
  CheckCircle,
  Building,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

export const DistrictPage: React.FC = () => {
  const [selectedTaluka, setSelectedTaluka] = useState('all');

  const talukas = [
    { id: 'all', name: 'All Talukas (District Aggregate)' },
    { id: 'pandharpur', name: 'Pandharpur Taluka' },
    { id: 'barshi', name: 'Barshi Taluka' },
    { id: 'malshiras', name: 'Malshiras Taluka' },
    { id: 'daund', name: 'Daund Taluka' },
    { id: 'shirur', name: 'Shirur Taluka' },
  ];

  const clusterData = [
    {
      taluka: 'Pandharpur',
      clusters: 8,
      children: 342,
      activeVolunteers: 18,
      attendanceRate: '88.4%',
      flnMastery: 'Level 2 (64%)',
      safeguardingSLA: '100% On-Time',
    },
    {
      taluka: 'Malshiras',
      clusters: 6,
      children: 278,
      activeVolunteers: 14,
      attendanceRate: '84.2%',
      flnMastery: 'Level 1 (71%)',
      safeguardingSLA: '100% On-Time',
    },
    {
      taluka: 'Barshi',
      clusters: 5,
      children: 196,
      activeVolunteers: 11,
      attendanceRate: '91.0%',
      flnMastery: 'Level 2 (58%)',
      safeguardingSLA: '100% On-Time',
    },
    {
      taluka: 'Daund',
      clusters: 9,
      children: 412,
      activeVolunteers: 22,
      attendanceRate: '86.7%',
      flnMastery: 'Level 2 (62%)',
      safeguardingSLA: '100% On-Time',
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 w-full max-w-[var(--container)] mx-auto px-4 sm:px-6 lg:px-[clamp(16px,4.5vw,72px)] py-10 lg:py-16">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--role-district-bg)] text-[var(--role-district-fg)] text-xs font-bold uppercase tracking-wider">
            <Landmark className="w-3.5 h-3.5" />
            <span>District &amp; Taluka Administration Portal</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-[var(--color-primary-deep)] tracking-tight">
            District Child Welfare Telemetry
          </h1>
          <p className="text-base sm:text-lg text-[var(--color-text-muted)] leading-relaxed">
            Macro-level tracking for District Collectors, Education Officers (Samagra Shiksha), and Child Protection Units monitoring seasonal migrant children across Maharashtra.
          </p>
        </div>

        {/* Executive KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-12">
          <div className="bg-[var(--color-surface)] p-5 sm:p-6 rounded-[22px] border border-[var(--color-border)] shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Migrant Cohorts</span>
            <div className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)] mt-1">28 Clusters</div>
            <p className="text-xs text-[var(--color-success)] mt-1">Sugar factories &amp; kilns</p>
          </div>
          <div className="bg-[var(--color-surface)] p-5 sm:p-6 rounded-[22px] border border-[var(--color-border)] shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Enrolled Children</span>
            <div className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)] mt-1">1,228</div>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">100% guardian consent verified</p>
          </div>
          <div className="bg-[var(--color-surface)] p-5 sm:p-6 rounded-[22px] border border-[var(--color-border)] shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Average Attendance</span>
            <div className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)] mt-1">87.5%</div>
            <p className="text-xs text-[var(--color-success)] mt-1">Consistently high participation</p>
          </div>
          <div className="bg-[var(--color-surface)] p-5 sm:p-6 rounded-[22px] border border-[var(--color-border)] shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">FLN Progression</span>
            <div className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)] mt-1">+38% YoY</div>
            <p className="text-xs text-[var(--color-success)] mt-1">Transition to Level 2 literacy</p>
          </div>
        </div>

        {/* Taluka Cluster Overview */}
        <div className="bg-[var(--color-surface)] p-6 sm:p-8 rounded-[26px] border border-[var(--color-border)] shadow-[var(--shadow-card)] mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--color-primary-deep)]">
                Taluka-Level Field Operations
              </h2>
              <p className="text-sm text-[var(--color-text-muted)]">
                Aggregated cohort progress and volunteer teacher allocation.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedTaluka}
                onChange={(e) => setSelectedTaluka(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] text-xs sm:text-sm font-semibold text-[var(--color-text)] outline-none"
              >
                {talukas.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  <th className="py-3 px-3">Taluka</th>
                  <th className="py-3 px-3">Learning Clusters</th>
                  <th className="py-3 px-3">Children Tracked</th>
                  <th className="py-3 px-3">Active Volunteers</th>
                  <th className="py-3 px-3">Avg Attendance</th>
                  <th className="py-3 px-3">FLN Proficiency</th>
                  <th className="py-3 px-3">Safeguarding SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]/60">
                {clusterData.map((row) => (
                  <tr key={row.taluka} className="hover:bg-[var(--color-bg)]/40 transition-colors">
                    <td className="py-3.5 px-3 font-semibold text-[var(--color-primary-deep)] font-display text-base">
                      {row.taluka}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[var(--color-text)]">{row.clusters} clusters</td>
                    <td className="py-3.5 px-3 font-semibold text-[var(--color-text)]">{row.children}</td>
                    <td className="py-3.5 px-3 text-[var(--color-text-muted)]">{row.activeVolunteers} trained</td>
                    <td className="py-3.5 px-3 font-semibold text-[var(--color-success)]">{row.attendanceRate}</td>
                    <td className="py-3.5 px-3 text-[var(--color-text)]">{row.flnMastery}</td>
                    <td className="py-3.5 px-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--tint-mint)] text-[var(--color-success)]">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>{row.safeguardingSLA}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inter-Departmental Alignment */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="p-6 rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--tint-sky)] text-[var(--color-info)] flex items-center justify-center">
              <Building className="w-5 h-5" />
            </div>
            <h3 className="font-display font-semibold text-lg text-[var(--color-primary-deep)]">
              Samagra Shiksha (Zilla Parishad)
            </h3>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              Enables local Zilla Parishad primary schools to receive Learning Passports and automatically accept returning migrant children without demoting grades.
            </p>
          </div>

          <div className="p-6 rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--tint-peach)] text-[var(--color-accent-text)] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-display font-semibold text-lg text-[var(--color-primary-deep)]">
              Women &amp; Child Development (DCPU)
            </h3>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              Provides direct confidential notification to District Child Protection Officers whenever urgent safety incidents or hazardous labour risks are flagged.
            </p>
          </div>

          <div className="p-6 rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--tint-mint)] text-[var(--color-success)] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-display font-semibold text-lg text-[var(--color-primary-deep)]">
              NITI Aayog &amp; Aspirational Talukas
            </h3>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              Contributes verified foundational learning metrics to district KPIs for social infrastructure development and child welfare indices.
            </p>
          </div>
        </div>

        {/* Admin Login Callout */}
        <div className="bg-[var(--color-surface)] p-8 sm:p-10 rounded-[26px] border border-[var(--color-border)] shadow-[var(--shadow-card)] text-center space-y-4">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)]">
            Authorized Administrative Access
          </h2>
          <p className="text-sm sm:text-base text-[var(--color-text-muted)] max-w-xl mx-auto">
            Designated Block Education Officers (BEO), Taluka coordinators, and DCPU leads can log in to view detailed live cohort analytics and verify volunteer certifications.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to="/login"
              className="px-6 py-3 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-sm shadow-md transition-all inline-flex items-center gap-2 min-h-[48px]"
            >
              <span>Administrative Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/safety"
              className="px-6 py-3 rounded-full border-2 border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--tint-mint)] font-semibold text-sm transition-colors min-h-[48px] flex items-center"
            >
              Safeguarding &amp; Reporting Protocols
            </Link>
          </div>
        </div>
      </main>

      <footer className="w-full bg-[var(--color-bg)] border-t border-[var(--color-border)] py-6 px-4 text-center text-sm text-[var(--color-text-muted)]">
        <div className="max-w-[var(--container)] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} VATSALYA Platform. Community-Led Child Welfare.</p>
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:text-[var(--color-primary)]">Privacy</Link>
            <Link to="/safety" className="hover:text-[var(--color-primary)]">Safety</Link>
            <Link to="/resources" className="hover:text-[var(--color-primary)]">Resources</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
