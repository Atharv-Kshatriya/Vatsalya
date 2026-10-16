import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import {
  Building2,
  Send,
  CheckCircle2,
  ArrowRight,
  Shield,
  Search,
  Filter,
  Share2,
  ChevronRight,
  MapPin,
  BookOpen,
} from 'lucide-react';

interface PartnerOrg {
  id: string;
  name: string;
  focus: string;
  districts: string[];
  activeCenters: number;
  contactPerson: string;
  status: 'active' | 'onboarding';
}

interface ReferralRecord {
  id: string;
  referralCode: string;
  caseCode: string;
  childAlias: string;
  originOrg: string;
  originDistrict: string;
  destinationOrg: string;
  destinationDistrict: string;
  learningLevel: string;
  industry: string;
  status: 'en_route' | 'received' | 'enrolled' | 'pending';
  dispatchedDate: string;
}

const PARTNER_ORGS: PartnerOrg[] = [
  {
    id: 'pratham',
    name: 'Pratham Education Foundation',
    focus: 'FLN Teaching at Sugarcane Harvest Camps',
    districts: ['Kolhapur', 'Sangli', 'Satara', 'Solapur'],
    activeCenters: 42,
    contactPerson: 'Sunita Patil (Regional Lead)',
    status: 'active',
  },
  {
    id: 'doorstep',
    name: 'Door Step School',
    focus: 'Brick Kiln & Construction Site Non-Formal Classes',
    districts: ['Pune', 'Thane', 'Mumbai Suburban'],
    activeCenters: 28,
    contactPerson: 'Rajesh Kadam (Field Director)',
    status: 'active',
  },
  {
    id: 'mobilecreches',
    name: 'Mobile Crèches Maharashtra',
    focus: 'Daycare & Primary Learning at Infrastructure Sites',
    districts: ['Nagpur', 'Nashik', 'Aurangabad / Chhatrapati Sambhajinagar'],
    activeCenters: 19,
    contactPerson: 'Meera Deshmukh (Zonal Officer)',
    status: 'active',
  },
  {
    id: 'gramin',
    name: 'Gramin Shikshan Sanstha',
    focus: 'Tribal & Migrant Seasonal Residential Hostels',
    districts: ['Nandurbar', 'Dhule', 'Palghar'],
    activeCenters: 15,
    contactPerson: 'Anand Gavit (Coordinator)',
    status: 'active',
  },
];

const INITIAL_REFERRALS: ReferralRecord[] = [
  {
    id: 'ref-1',
    referralCode: 'REF-2026-891',
    caseCode: 'D3A7B901C4',
    childAlias: 'Asha',
    originOrg: 'Gramin Shikshan Sanstha',
    originDistrict: 'Beed',
    destinationOrg: 'Pratham Education Foundation',
    destinationDistrict: 'Kolhapur',
    learningLevel: 'Reading: Words (L1) • Maths: Add (L2)',
    industry: 'Sugarcane Harvester Camp',
    status: 'en_route',
    dispatchedDate: '2026-10-15',
  },
  {
    id: 'ref-2',
    referralCode: 'REF-2026-892',
    caseCode: 'E821F0A6B2',
    childAlias: 'Rohan',
    originOrg: 'Door Step School',
    originDistrict: 'Nashik',
    destinationOrg: 'Mobile Crèches Maharashtra',
    destinationDistrict: 'Pune',
    learningLevel: 'Reading: Sentences (L2) • Maths: Multi-digit (L3)',
    industry: 'Brick Kiln Migration',
    status: 'enrolled',
    dispatchedDate: '2026-10-12',
  },
  {
    id: 'ref-3',
    referralCode: 'REF-2026-893',
    caseCode: 'F4902187AA',
    childAlias: 'Kavita',
    originOrg: 'Mobile Crèches Maharashtra',
    originDistrict: 'Jalna',
    destinationOrg: 'Pratham Education Foundation',
    destinationDistrict: 'Solapur',
    learningLevel: 'Reading: Letters (L0) • Maths: Counting (L1)',
    industry: 'Seasonal Cotton Ginning',
    status: 'received',
    dispatchedDate: '2026-10-14',
  },
];

export const PartnersPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'network' | 'referrals' | 'new_referral'>('referrals');
  const [referrals, setReferrals] = useState<ReferralRecord[]>(INITIAL_REFERRALS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // New referral form state
  const [formData, setFormData] = useState({
    caseCode: 'D3A7B901C4',
    childAlias: 'Asha',
    originDistrict: 'Beed',
    destinationOrg: 'Pratham Education Foundation',
    destinationDistrict: 'Kolhapur',
    industry: 'Sugarcane Harvester Camp',
    learningLevel: 'Reading L1, Maths L2',
    notes: 'Family arrived at Panchganga Sugar Factory site.',
  });
  const [submittedMessage, setSubmittedMessage] = useState(false);

  const filteredReferrals = referrals.filter((ref) => {
    const matchesSearch =
      ref.childAlias.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ref.caseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ref.referralCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ref.destinationDistrict.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ref.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateReferral = (e: React.FormEvent) => {
    e.preventDefault();
    const newRef: ReferralRecord = {
      id: `ref-${Date.now()}`,
      referralCode: `REF-2026-${Math.floor(100 + Math.random() * 900)}`,
      caseCode: formData.caseCode.trim().toUpperCase(),
      childAlias: formData.childAlias,
      originOrg: 'VATSALYA Community Network',
      originDistrict: formData.originDistrict,
      destinationOrg: formData.destinationOrg,
      destinationDistrict: formData.destinationDistrict,
      learningLevel: formData.learningLevel,
      industry: formData.industry,
      status: 'en_route',
      dispatchedDate: new Date().toISOString().split('T')[0],
    };

    setReferrals([newRef, ...referrals]);
    setSubmittedMessage(true);
    setTimeout(() => {
      setSubmittedMessage(false);
      setActiveTab('referrals');
    }, 1800);
  };

  const markStatus = (id: string, newStatus: 'en_route' | 'received' | 'enrolled') => {
    setReferrals(
      referrals.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
    );
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="container mx-auto max-w-6xl px-4 py-8 flex-1">
        {/* Header Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-sand">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-peach text-accent-text text-xs font-bold uppercase tracking-wider mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>Inter-Agency Federation</span>
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary-deep">
              Partner & NGO Federation Portal
            </h1>
            <p className="text-ink-muted text-sm sm:text-base mt-1 max-w-2xl">
              Coordinating multi-taluka learning continuity between frontline grassroots NGOs,
              brick-kiln educators, and seasonal migrant camp coordinators across Maharashtra.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/app/transfer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-sand hover:bg-sand-dark text-ink font-semibold text-sm transition-colors"
            >
              <Share2 className="w-4 h-4 text-primary" />
              <span>Direct Record Transfer</span>
            </Link>
            <button
              onClick={() => setActiveTab('new_referral')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow-sm transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Dispatch New Referral</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-sand mb-6">
          <button
            onClick={() => setActiveTab('referrals')}
            className={`pb-3 px-4 font-semibold text-sm transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'referrals'
                ? 'border-primary text-primary'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            <span>Live Referral Exchange</span>
            <span className="px-2 py-0.5 rounded-full bg-sand text-xs font-bold text-ink">
              {referrals.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('network')}
            className={`pb-3 px-4 font-semibold text-sm transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'network'
                ? 'border-primary text-primary'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Participating NGOs ({PARTNER_ORGS.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('new_referral')}
            className={`pb-3 px-4 font-semibold text-sm transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'new_referral'
                ? 'border-primary text-primary'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>Dispatch Child Referral</span>
          </button>
        </div>

        {/* Tab 1: Live Referral Exchange */}
        {activeTab === 'referrals' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="bg-white p-4 rounded-xl border border-sand shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search alias, case code, district..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-sand bg-cream/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="w-4 h-4 text-ink-muted" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="py-2 px-3 rounded-lg border border-sand bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 text-ink"
                >
                  <option value="all">All Referral Statuses</option>
                  <option value="en_route">En Route / In Transit</option>
                  <option value="received">Received by Partner</option>
                  <option value="enrolled">Enrolled in Classes</option>
                </select>
              </div>
            </div>

            {/* Referrals Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredReferrals.map((ref) => {
                const isEnRoute = ref.status === 'en_route';
                const isReceived = ref.status === 'received';
                const isEnrolled = ref.status === 'enrolled';

                return (
                  <div
                    key={ref.id}
                    className="bg-white rounded-xl border border-sand p-5 shadow-sm hover:border-primary/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Top status & code */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-mono text-xs font-bold text-ink-muted px-2 py-0.5 rounded bg-sand/60">
                          {ref.referralCode}
                        </span>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                            isEnrolled
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isReceived
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {isEnrolled ? '✓ Enrolled' : isReceived ? '📍 Received' : '🚀 In Transit'}
                        </span>
                      </div>

                      {/* Child Alias and Case Code */}
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-display font-bold text-xl text-primary-deep">
                            {ref.childAlias}
                          </h3>
                          <p className="font-mono text-xs text-ink-muted">
                            Case Code: {ref.caseCode}
                          </p>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-peach flex items-center justify-center text-primary font-bold text-sm">
                          {ref.childAlias[0]}
                        </div>
                      </div>

                      {/* Corridor route */}
                      <div className="p-3 bg-cream/60 rounded-lg border border-sand/70 text-xs mb-3 space-y-1.5">
                        <div className="flex items-center justify-between text-ink-muted">
                          <span>From:</span>
                          <span className="font-semibold text-ink">{ref.originDistrict} ({ref.originOrg})</span>
                        </div>
                        <div className="flex items-center justify-center py-0.5 text-primary">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex items-center justify-between text-ink-muted">
                          <span>To:</span>
                          <span className="font-semibold text-ink">{ref.destinationDistrict} ({ref.destinationOrg})</span>
                        </div>
                      </div>

                      {/* Migration Reason / Sector */}
                      <div className="text-xs text-ink-muted mb-2">
                        <span className="font-semibold text-ink">Sector:</span> {ref.industry}
                      </div>
                      <div className="text-xs text-ink-muted mb-4">
                        <span className="font-semibold text-ink">Learning:</span> {ref.learningLevel}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-3 border-t border-sand flex items-center justify-between gap-2">
                      {isEnRoute && (
                        <button
                          onClick={() => markStatus(ref.id, 'received')}
                          className="w-full py-2 px-3 rounded-lg bg-sand hover:bg-sand-dark text-ink font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                        >
                          <MapPin className="w-3.5 h-3.5 text-primary" />
                          <span>Mark Located at Site</span>
                        </button>
                      )}
                      {isReceived && (
                        <button
                          onClick={() => markStatus(ref.id, 'enrolled')}
                          className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Enroll in Today's Teaching Plan</span>
                        </button>
                      )}
                      {isEnrolled && (
                        <div className="w-full text-center text-xs text-emerald-700 font-bold py-1 bg-emerald-50 rounded">
                          Learning Seamlessly Continued
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Participating NGOs */}
        {activeTab === 'network' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PARTNER_ORGS.map((org) => (
              <div
                key={org.id}
                className="bg-white rounded-xl border border-sand p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 className="font-display font-bold text-xl text-primary-deep">
                        {org.name}
                      </h3>
                      <p className="text-sm text-primary font-medium mt-0.5">
                        {org.focus}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase">
                      Federated
                    </span>
                  </div>

                  <div className="my-4 space-y-2 text-sm text-ink-muted">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-accent-text" />
                      <span>Districts: <strong className="text-ink">{org.districts.join(', ')}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-accent-text" />
                      <span>Operating Field Centers: <strong className="text-ink">{org.activeCenters} active units</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-accent-text" />
                      <span>Zonal Lead: <strong className="text-ink">{org.contactPerson}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-sand flex items-center justify-between">
                  <span className="text-xs text-ink-muted">MOU Protocol: PoC V2.4</span>
                  <button
                    onClick={() => {
                      setFormData({ ...formData, destinationOrg: org.name });
                      setActiveTab('new_referral');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-hover"
                  >
                    <span>Route Referrals to this NGO</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Dispatch New Referral */}
        {activeTab === 'new_referral' && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-sand p-6 sm:p-8 shadow-sm">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-full bg-peach mx-auto flex items-center justify-center text-primary mb-3">
                <Send className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-2xl text-primary-deep">
                Dispatch Cross-Agency Migrant Referral
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                Notify receiving frontline teams in the destination district before the migrant family arrives.
              </p>
            </div>

            {submittedMessage ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="font-display font-bold text-lg text-emerald-900">
                  Referral Dispatched Successfully!
                </h3>
                <p className="text-xs text-emerald-700">
                  Destination volunteers and SMS emergency coordinators in {formData.destinationDistrict} have received the dispatch notice.
                </p>
              </div>
            ) : (
              <form onSubmit={handleCreateReferral} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                      Child Case Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.caseCode}
                      onChange={(e) => setFormData({ ...formData, caseCode: e.target.value })}
                      placeholder="e.g. D3A7B901C4"
                      className="w-full px-3 py-2.5 rounded-lg border border-sand bg-cream/40 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                      First Name / Alias *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.childAlias}
                      onChange={(e) => setFormData({ ...formData, childAlias: e.target.value })}
                      placeholder="e.g. Asha"
                      className="w-full px-3 py-2.5 rounded-lg border border-sand bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                      Origin Taluka / District
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.originDistrict}
                      onChange={(e) => setFormData({ ...formData, originDistrict: e.target.value })}
                      placeholder="e.g. Beed (Parli)"
                      className="w-full px-3 py-2.5 rounded-lg border border-sand bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                      Destination District *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.destinationDistrict}
                      onChange={(e) => setFormData({ ...formData, destinationDistrict: e.target.value })}
                      placeholder="e.g. Kolhapur (Hatkanangle)"
                      className="w-full px-3 py-2.5 rounded-lg border border-sand bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                      Receiving NGO Partner *
                    </label>
                    <select
                      value={formData.destinationOrg}
                      onChange={(e) => setFormData({ ...formData, destinationOrg: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-lg border border-sand bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      {PARTNER_ORGS.map((org) => (
                        <option key={org.id} value={org.name}>
                          {org.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                      Migration Sector / Industry
                    </label>
                    <select
                      value={formData.industry}
                      onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-lg border border-sand bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="Sugarcane Harvester Camp">Sugarcane Harvester Camp</option>
                      <option value="Brick Kiln Migration">Brick Kiln Migration</option>
                      <option value="Construction & Infrastructure Site">Construction & Infrastructure Site</option>
                      <option value="Seasonal Cotton Ginning">Seasonal Cotton Ginning</option>
                      <option value="Other Agricultural Harvest">Other Agricultural Harvest</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                    Learning Passport FLN Level
                  </label>
                  <input
                    type="text"
                    value={formData.learningLevel}
                    onChange={(e) => setFormData({ ...formData, learningLevel: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg border border-sand bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                    Camp Location Hints (No personal data)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-sand bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <p className="text-xs text-ink-muted mt-1">
                    Strict privacy rule: Do NOT include phone numbers, Aadhaar, religion, or exact GPS coordinates.
                  </p>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('referrals')}
                    className="px-5 py-2.5 rounded-full border border-sand text-ink-muted text-sm font-semibold hover:bg-sand/40 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-sm transition-all flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Confirm & Dispatch</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
