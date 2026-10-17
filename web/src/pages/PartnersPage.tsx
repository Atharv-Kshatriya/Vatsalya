import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import {
  Building2,
  Search,
  Filter,
  CheckCircle,
  ArrowRight,
  HeartHandshake,
  Shield,
  Layers,
} from 'lucide-react';

export const PartnersPage: React.FC = () => {
  const [selectedCorridor, setSelectedCorridor] = useState('all');
  const [caseCodeSearch, setCaseCodeSearch] = useState('');
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);

  const corridors = [
    { id: 'all', name: 'All Corridors' },
    { id: 'solapur', name: 'Solapur Sugarcane Belt' },
    { id: 'kolhapur', name: 'Kolhapur Mills Cluster' },
    { id: 'ahmednagar', name: 'Ahmednagar Brick Kilns' },
    { id: 'beed', name: 'Beed Migrant Source Hub' },
  ];

  const sampleReferrals = [
    {
      id: 'REF-8921',
      childCase: '9F2A1C',
      village: 'Koregaon Shivar',
      taluka: 'Pandharpur',
      serviceType: 'Health & Immunization Check',
      partner: 'Gramin Aarogya Trust',
      status: 'In Progress',
      priority: 'High',
      updated: '2 hours ago',
    },
    {
      id: 'REF-8922',
      childCase: '4E8B7D',
      village: 'Bhadalwadi Karkhana',
      taluka: 'Daund',
      serviceType: 'Mid-Day Nutrition Linkage',
      partner: 'Annapurna Seva Kendra',
      status: 'Fulfilled',
      priority: 'Medium',
      updated: 'Yesterday',
    },
    {
      id: 'REF-8923',
      childCase: '7C3D9E',
      village: 'Ghodegaon Vasti',
      taluka: 'Nevasa',
      serviceType: 'School Re-enrollment Kit',
      partner: 'Shiksha Setu Foundation',
      status: 'Pending Intake',
      priority: 'Medium',
      updated: '3 days ago',
    },
    {
      id: 'REF-8924',
      childCase: '2A5F8B',
      village: 'Shirur Kilns',
      taluka: 'Shirur',
      serviceType: 'Eye & Dental Screening',
      partner: 'Netra Jyoti Mobile Clinic',
      status: 'Scheduled',
      priority: 'Low',
      updated: '4 days ago',
    },
  ];

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseCodeSearch.trim()) return;
    setSearchFeedback(`Case Code [${caseCodeSearch.toUpperCase()}] located: Active learning cohort verified in Koregaon Shivar cluster.`);
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="flex-1 w-full max-w-[var(--container)] mx-auto px-4 sm:px-6 lg:px-[clamp(16px,4.5vw,72px)] py-10 lg:py-16">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--role-partner-bg)] text-[var(--role-partner-fg)] text-xs font-bold uppercase tracking-wider">
            <Building2 className="w-3.5 h-3.5" />
            <span>NGO &amp; Service Partners Portal</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl text-[var(--color-primary-deep)] tracking-tight">
            Collaborative Child Support
          </h1>
          <p className="text-base sm:text-lg text-[var(--color-text-muted)] leading-relaxed">
            Connecting grassroots NGOs, healthcare providers, and child welfare advocates to bridge nutrition, education, and essential care across seasonal migration routes.
          </p>

          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              to="/partners/register"
              className="px-6 py-3 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-sm shadow-md transition-all inline-flex items-center gap-2 min-h-[46px]"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Register Facility (Anganwadi / Hospital)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/partners/dashboard"
              className="px-6 py-3 rounded-full border-2 border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--tint-mint)] font-semibold text-sm transition-colors min-h-[46px] inline-flex items-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              <span>Access Partner Case Dashboard</span>
            </Link>
          </div>
        </div>

        {/* Portal Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-12">
          <div className="bg-[var(--color-surface)] p-5 sm:p-6 rounded-[22px] border border-[var(--color-border)] shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Active Partners</span>
            <div className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)] mt-1">28</div>
            <p className="text-xs text-[var(--color-success)] mt-1">Across 14 sugar belts</p>
          </div>
          <div className="bg-[var(--color-surface)] p-5 sm:p-6 rounded-[22px] border border-[var(--color-border)] shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Referrals Routed</span>
            <div className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)] mt-1">1,420+</div>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">Nutrition, health, kits</p>
          </div>
          <div className="bg-[var(--color-surface)] p-5 sm:p-6 rounded-[22px] border border-[var(--color-border)] shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Avg Fulfillment</span>
            <div className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)] mt-1">4.2 Days</div>
            <p className="text-xs text-[var(--color-success)] mt-1">Rapid field response</p>
          </div>
          <div className="bg-[var(--color-surface)] p-5 sm:p-6 rounded-[22px] border border-[var(--color-border)] shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Corridors Covered</span>
            <div className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)] mt-1">6 Districts</div>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">Pune, Solapur, Beed...</p>
          </div>
        </div>

        {/* Quick Case Lookup Box */}
        <div className="bg-[var(--color-surface)] p-6 sm:p-8 rounded-[24px] border border-[var(--color-border)] shadow-[var(--shadow-card)] mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <Search className="w-5 h-5 text-[var(--color-primary)]" />
              <h2 className="font-display font-bold text-xl text-[var(--color-primary-deep)]">
                Privacy-Preserving Case Verification
              </h2>
            </div>
            <p className="text-sm text-[var(--color-text-muted)] mb-4">
              Enter the random 6-character case code from a child’s physical Learning Passport to verify active group enrollment without exposing sensitive identities.
            </p>
            <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="e.g. 9F2A1C"
                value={caseCodeSearch}
                onChange={(e) => setCaseCodeSearch(e.target.value)}
                maxLength={6}
                className="flex-1 px-4 py-3 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] text-sm font-mono uppercase tracking-widest focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] outline-none"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-sm transition-colors min-h-[46px]"
              >
                Verify Code
              </button>
            </form>
            {searchFeedback && (
              <div className="mt-3 p-3 rounded-xl bg-[var(--tint-mint)] text-[var(--color-primary-deep)] text-sm font-medium flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[var(--color-success)] flex-shrink-0" />
                <span>{searchFeedback}</span>
              </div>
            )}
          </div>
        </div>

        {/* Referrals & Corridor Tracking Feed */}
        <div className="bg-[var(--color-surface)] p-6 sm:p-8 rounded-[26px] border border-[var(--color-border)] shadow-xs mb-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--color-primary-deep)]">
                Active Service Referrals
              </h2>
              <p className="text-sm text-[var(--color-text-muted)]">
                Live field requirements raised by teaching volunteers for partner fulfillment.
              </p>
            </div>

            {/* Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[var(--color-text-muted)]" />
              <select
                value={selectedCorridor}
                onChange={(e) => setSelectedCorridor(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] text-xs sm:text-sm font-semibold text-[var(--color-text)] outline-none"
              >
                {corridors.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  <th className="py-3 px-3">Referral ID</th>
                  <th className="py-3 px-3">Case Code</th>
                  <th className="py-3 px-3">Cluster / Village</th>
                  <th className="py-3 px-3">Service Need</th>
                  <th className="py-3 px-3">Partner Assigned</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]/60">
                {sampleReferrals.map((ref) => (
                  <tr key={ref.id} className="hover:bg-[var(--color-bg)]/40 transition-colors">
                    <td className="py-3.5 px-3 font-semibold text-[var(--color-primary)] font-mono">{ref.id}</td>
                    <td className="py-3.5 px-3 font-mono font-bold text-[var(--color-text)]">{ref.childCase}</td>
                    <td className="py-3.5 px-3 text-[var(--color-text-muted)]">
                      <span className="font-medium text-[var(--color-text)]">{ref.village}</span> ({ref.taluka})
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[var(--color-text)]">{ref.serviceType}</td>
                    <td className="py-3.5 px-3 text-[var(--color-text-muted)]">{ref.partner}</td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                          ref.status === 'Fulfilled'
                            ? 'bg-[var(--tint-mint)] text-[var(--color-success)]'
                            : ref.status === 'In Progress'
                            ? 'bg-[var(--tint-sky)] text-[var(--color-info)]'
                            : 'bg-[var(--tint-peach)] text-[var(--color-accent-text)]'
                        }`}
                      >
                        {ref.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[var(--color-text-muted)]">{ref.updated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Partner Engagement Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="p-6 rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs space-y-3">
            <HeartHandshake className="w-7 h-7 text-[var(--role-partner-fg)]" />
            <h3 className="font-display font-semibold text-lg text-[var(--color-primary-deep)]">
              Direct Referral Routing
            </h3>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              When a volunteer spots a child requiring urgent nutrition support or medical consultation, referrals route directly to registered taluka partners.
            </p>
          </div>

          <div className="p-6 rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs space-y-3">
            <Layers className="w-7 h-7 text-[var(--color-info)]" />
            <h3 className="font-display font-semibold text-lg text-[var(--color-primary-deep)]">
              Corridor Migration Data
            </h3>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              Understand movement timing between Marathwada source villages and Western Maharashtra sugar factories to preposition learning supplies.
            </p>
          </div>

          <div className="p-6 rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xs space-y-3">
            <Shield className="w-7 h-7 text-[var(--color-success)]" />
            <h3 className="font-display font-semibold text-lg text-[var(--color-primary-deep)]">
              Zero Identification Risk
            </h3>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              All coordination uses non-derivable random case codes. Children and families remain completely protected from tracking and unwanted disclosure.
            </p>
          </div>
        </div>

        {/* Action Callout */}
        <div className="bg-[var(--tint-peach)] p-8 sm:p-10 rounded-[26px] border border-[var(--color-border)] text-center space-y-4">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--color-primary-deep)]">
            Partner With VATSALYA in Your District
          </h2>
          <p className="text-sm sm:text-base text-[var(--color-text)] max-w-xl mx-auto">
            Are you a registered non-profit, medical foundation, or education coalition working with seasonal migrant families in Maharashtra? Connect with our coordinator network.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to="/partners/register"
              className="px-6 py-3 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold text-sm shadow-md transition-all inline-flex items-center gap-2 min-h-[48px]"
            >
              <span>Register Anganwadi / Hospital Facility</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/partners/dashboard"
              className="px-6 py-3 rounded-full border-2 border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-white font-semibold text-sm transition-colors min-h-[48px] flex items-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              <span>Open Case Dashboard</span>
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
