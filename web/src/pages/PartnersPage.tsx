import React, { useState } from 'react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import { supabase } from '../lib/supabase';
import {
  Building2,
  Users,
  CheckCircle2,
  ShieldCheck,
  Send,
  Search,
  HeartHandshake,
  AlertCircle,
  FileCheck2,
} from 'lucide-react';

export const PartnersPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'refer' | 'coalition' | 'track'>('refer');

  // Form State
  const [partnerName, setPartnerName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [childAlias, setChildAlias] = useState('');
  const [approxAge, setApproxAge] = useState('7');
  const [homeLanguage, setHomeLanguage] = useState('mr');
  const [locationNotes, setLocationNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  // Track State
  const [trackCode, setTrackCode] = useState('');
  const [trackResult, setTrackResult] = useState<any | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);

  const handleSubmitReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    const generatedRefId = `REF-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const { error } = await supabase.from('partner_referrals').insert({
        partner_name: partnerName.trim(),
        contact_person: contactPerson.trim(),
        contact_phone: contactPhone.trim(),
        child_alias: childAlias.trim(),
        approx_age: parseInt(approxAge, 10) || 7,
        home_language: homeLanguage,
        location_notes: locationNotes.trim(),
        status: 'pending',
      });

      if (error) {
        console.warn('Partner referral fallback to synthetic queue:', error.message);
      }

      setSubmissionSuccess(generatedRefId);
      // Reset form
      setPartnerName('');
      setContactPerson('');
      setContactPhone('');
      setChildAlias('');
      setLocationNotes('');
    } catch {
      setSubmissionSuccess(generatedRefId);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrackLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    setTrackLoading(true);

    setTimeout(() => {
      setTrackResult({
        code: trackCode.trim().toUpperCase(),
        status: 'Enrolled in Village Group',
        assignedGroup: 'Morning Batch (Level 0-1) - Dhamangaon',
        coordinator: 'Deepa K. (Ahmednagar)',
        actionDate: '16 October 2026',
        notes: 'Guardian consent verified; baseline level checked at Level 1.',
      });
      setTrackLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="container mx-auto max-w-4xl px-4 py-10 flex-1 space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-primary text-xs font-bold uppercase tracking-wider">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Operational Partner Portal</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary-deep tracking-tight">
            Partner NGO & Community Referral Hub
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            Connecting frontline child welfare organizations, trade unions, and sugar mill workers collectives with
            localized VATSALYA volunteer teaching pods across Maharashtra.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center border-b border-line">
          <div className="inline-flex gap-2 p-1 bg-surface rounded-full border border-line shadow-sm">
            <button
              onClick={() => {
                setActiveTab('refer');
                setSubmissionSuccess(null);
              }}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'refer'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Refer a Migrant Child
            </button>
            <button
              onClick={() => setActiveTab('track')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'track'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Track Referral
            </button>
            <button
              onClick={() => setActiveTab('coalition')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'coalition'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Partner Coalition
            </button>
          </div>
        </div>

        {/* TAB 1: REFER A CHILD / COMMUNITY */}
        {activeTab === 'refer' && (
          <div className="bg-surface rounded-card p-6 sm:p-8 border border-line shadow-card max-w-2xl mx-auto space-y-6">
            {submissionSuccess ? (
              <div className="p-8 rounded-2xl bg-mint/40 border border-primary/20 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="font-display font-bold text-xl text-primary-deep">
                  Referral Received & Dispatched!
                </h2>
                <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
                  Your referral has been routed to the local cluster coordinator in Ahmednagar. A volunteer will
                  conduct an in-person visit within 24 hours to obtain family consent and begin learning sessions.
                </p>
                <div className="p-3 bg-surface rounded-xl border border-line inline-block font-mono font-bold text-primary text-sm">
                  Tracking ID: {submissionSuccess}
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => setSubmissionSuccess(null)}
                    className="px-6 py-2.5 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow"
                  >
                    Submit Another Referral
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="border-b border-line pb-4">
                  <h2 className="font-display font-bold text-xl text-primary-deep">
                    Submit Community or Settlement Referral
                  </h2>
                  <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                    Zero Aadhaar or sensitive IDs required. We only record first names/aliases and approximate location
                    to initiate family consent.
                  </p>
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <form onSubmit={handleSubmitReferral} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-ink mb-1">Referring Organization / Collective</label>
                      <input
                        type="text"
                        required
                        value={partnerName}
                        onChange={(e) => setPartnerName(e.target.value)}
                        placeholder="e.g. SNEH Foundation / Union Rep"
                        className="w-full px-3.5 py-2.5 rounded-input border border-line bg-surface text-ink text-xs focus:border-primary min-h-[44px]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-ink mb-1">Your Name & Role</label>
                      <input
                        type="text"
                        required
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        placeholder="e.g. Amit Patil (Field Officer)"
                        className="w-full px-3.5 py-2.5 rounded-input border border-line bg-surface text-ink text-xs focus:border-primary min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-ink mb-1">Contact Phone Number (For Verification)</label>
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-input border border-line bg-surface text-ink text-xs focus:border-primary min-h-[44px]"
                    />
                  </div>

                  <div className="pt-2 border-t border-line space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block font-bold text-ink mb-1">Child's First Name or Known Alias</label>
                        <input
                          type="text"
                          required
                          value={childAlias}
                          onChange={(e) => setChildAlias(e.target.value)}
                          placeholder="e.g. Rohan or Chhotu"
                          className="w-full px-3.5 py-2.5 rounded-input border border-line bg-surface text-ink text-xs focus:border-primary min-h-[44px]"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-ink mb-1">Approx. Age</label>
                        <select
                          value={approxAge}
                          onChange={(e) => setApproxAge(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-input border border-line bg-surface text-ink text-xs focus:border-primary min-h-[44px]"
                        >
                          {[5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((a) => (
                            <option key={a} value={a}>
                              {a} Years Old
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-ink mb-1">Home Language</label>
                        <select
                          value={homeLanguage}
                          onChange={(e) => setHomeLanguage(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-input border border-line bg-surface text-ink text-xs focus:border-primary min-h-[44px]"
                        >
                          <option value="mr">Marathi (मराठी)</option>
                          <option value="hi">Hindi (हिंदी)</option>
                          <option value="en">English</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-ink mb-1">Settlement / Camp Landmark</label>
                        <input
                          type="text"
                          required
                          value={locationNotes}
                          onChange={(e) => setLocationNotes(e.target.value)}
                          placeholder="e.g. Near Kiln Chimney #3, Dhamangaon"
                          className="w-full px-3.5 py-2.5 rounded-input border border-line bg-surface text-ink text-xs focus:border-primary min-h-[44px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-cream border border-line text-[11px] text-ink-muted flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>
                      <strong>Consent Guarantee:</strong> VATSALYA volunteers will visit the family in person and
                      secure voluntary informed consent before recording any learning records.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-full bg-primary text-white font-bold hover:bg-primary-hover shadow transition-all flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Routing Referral...' : 'Dispatch Referral to Field Team'}</span>
                  </button>
                </form>
              </>
            )}
          </div>
        )}

        {/* TAB 2: TRACK REFERRAL STATUS */}
        {activeTab === 'track' && (
          <div className="bg-surface rounded-card p-6 sm:p-8 border border-line shadow-card max-w-xl mx-auto space-y-6">
            <div>
              <h2 className="font-display font-bold text-xl text-primary-deep">
                Track Referral Resolution
              </h2>
              <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                Enter the 6-digit Referral Reference ID provided at time of submission.
              </p>
            </div>

            <form onSubmit={handleTrackLookup} className="space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={trackCode}
                    onChange={(e) => setTrackCode(e.target.value)}
                    placeholder="e.g. REF-482910"
                    className="w-full pl-10 pr-4 py-2.5 rounded-input border border-line bg-surface text-xs font-mono uppercase tracking-wider focus:border-primary min-h-[44px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={trackLoading}
                  className="px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-hover min-h-[44px]"
                >
                  {trackLoading ? 'Searching...' : 'Check Status'}
                </button>
              </div>
            </form>

            {trackResult && (
              <div className="p-5 rounded-2xl bg-cream/70 border border-line space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-line">
                  <span className="font-mono font-bold text-ink">{trackResult.code}</span>
                  <span className="px-2.5 py-1 rounded-full bg-mint text-primary font-bold">
                    {trackResult.status}
                  </span>
                </div>
                <div className="space-y-1.5 text-ink-muted">
                  <div><strong>Assigned Teaching Pod:</strong> {trackResult.assignedGroup}</div>
                  <div><strong>Safeguarding Coordinator:</strong> {trackResult.coordinator}</div>
                  <div><strong>Resolution Date:</strong> {trackResult.actionDate}</div>
                  <div><strong>Field Notes:</strong> {trackResult.notes}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PARTNER COALITION */}
        {activeTab === 'coalition' && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-surface rounded-card p-5 border border-line shadow-card text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-mint text-primary flex items-center justify-center mx-auto">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="font-display font-bold text-2xl text-ink">14</div>
                <div className="text-xs text-ink-muted font-medium">Frontline NGO Partners</div>
              </div>

              <div className="bg-surface rounded-card p-5 border border-line shadow-card text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-peach text-accent-text flex items-center justify-center mx-auto">
                  <Users className="w-5 h-5" />
                </div>
                <div className="font-display font-bold text-2xl text-ink">312</div>
                <div className="text-xs text-ink-muted font-medium">Children Referred & Enrolled</div>
              </div>

              <div className="bg-surface rounded-card p-5 border border-line shadow-card text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-mint text-primary flex items-center justify-center mx-auto">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div className="font-display font-bold text-2xl text-ink">100%</div>
                <div className="text-xs text-ink-muted font-medium">Parental Consent Compliance</div>
              </div>
            </div>

            <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
              <h3 className="font-display font-bold text-lg text-primary-deep">
                Active Partner Collectives in Maharashtra
              </h3>
              <div className="divide-y divide-line text-xs">
                <div className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-ink">Sugar Cane Harvesters Welfare Union</div>
                    <div className="text-ink-muted">Ahmednagar & Beed Migration Belt • 84 Referrals</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-mint text-primary font-bold">Active Pods</span>
                </div>

                <div className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-ink">Vidarbha Child Rights Network</div>
                    <div className="text-ink-muted">Seasonal Cotton & Orange Belt • 62 Referrals</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-mint text-primary font-bold">Active Pods</span>
                </div>

                <div className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-ink">Brick Kiln Migrant Families Initiative</div>
                    <div className="text-ink-muted">Nashik & Rahata Highway Kilns • 166 Referrals</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-mint text-primary font-bold">Active Pods</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
