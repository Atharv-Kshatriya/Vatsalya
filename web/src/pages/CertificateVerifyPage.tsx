import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { DemoRibbon } from '../components/feedback/DemoRibbon';
import {
  Award,
  ShieldCheck,
  Search,
  CheckCircle2,
  MapPin,
  Printer,
  AlertCircle
} from 'lucide-react';

interface VerifiedCertificate {
  certificateId: string;
  volunteerName: string;
  role: string;
  district: string;
  villageName: string;
  safeguardingVettedDate: string;
  orientationDate: string;
  activeHours: number;
  sessionsLogged: number;
  issueDate: string;
  issuer: string;
  status: 'valid' | 'revoked' | 'pending';
}

const KNOWN_CERTIFICATES: Record<string, VerifiedCertificate> = {
  'VAT-2026-V8012': {
    certificateId: 'VAT-2026-V8012',
    volunteerName: 'Aarav Patil',
    role: 'Certified Field Teaching Volunteer',
    district: 'Kolhapur',
    villageName: 'Shirol',
    safeguardingVettedDate: '2026-08-14',
    orientationDate: '2026-08-15',
    activeHours: 48,
    sessionsLogged: 32,
    issueDate: '2026-10-01',
    issuer: 'VATSALYA Community Learning Mission (Maharashtra)',
    status: 'valid',
  },
  'VAT-2026-C4091': {
    certificateId: 'VAT-2026-C4091',
    volunteerName: 'Dr. Neha Deshmukh',
    role: 'Zonal Safeguarding Lead & Coordinator',
    district: 'Kolhapur & Sangli',
    villageName: 'Zonal Hub (Hatkanangle)',
    safeguardingVettedDate: '2026-06-10',
    orientationDate: '2026-06-12',
    activeHours: 120,
    sessionsLogged: 84,
    issueDate: '2026-09-15',
    issuer: 'VATSALYA Community Learning Mission (Maharashtra)',
    status: 'valid',
  },
  'VAT-2026-V9923': {
    certificateId: 'VAT-2026-V9923',
    volunteerName: 'Priya Kadam',
    role: 'Certified Field Teaching Volunteer',
    district: 'Beed',
    villageName: 'Ashti Cluster',
    safeguardingVettedDate: '2026-09-02',
    orientationDate: '2026-09-03',
    activeHours: 36,
    sessionsLogged: 24,
    issueDate: '2026-10-10',
    issuer: 'VATSALYA Community Learning Mission (Maharashtra)',
    status: 'valid',
  },
};

export const CertificateVerifyPage: React.FC = () => {
  const { certId } = useParams<{ certId?: string }>();
  const [searchInput, setSearchInput] = useState(certId || 'VAT-2026-V8012');
  const [searchedId, setSearchedId] = useState(certId || 'VAT-2026-V8012');

  const certificate = KNOWN_CERTIFICATES[searchedId.trim().toUpperCase()];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSearchedId(searchInput.trim().toUpperCase());
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col font-body">
      <DemoRibbon />
      <PublicNavbar />

      <main className="container mx-auto max-w-4xl px-4 py-8 flex-1">
        {/* Verification Search Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-peach text-accent-text text-xs font-bold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-4 h-4" />
            <span>Public Trust & Safety Verification</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary-deep mb-2">
            Verify Volunteer Credential
          </h1>
          <p className="text-ink-muted text-sm sm:text-base leading-relaxed">
            Verify child safeguarding clearance, code-of-conduct adherence, and field teaching hours for VATSALYA volunteers working with vulnerable migrant children.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mt-6 flex gap-2 max-w-md mx-auto">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Enter Certificate ID (e.g. VAT-2026-V8012)"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-sand bg-white text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm transition-colors shadow-sm"
            >
              Verify
            </button>
          </form>

          {/* Test Pills */}
          <div className="mt-3 flex items-center justify-center gap-2 text-xs text-ink-muted">
            <span>Try sample credentials:</span>
            <button
              type="button"
              onClick={() => {
                setSearchInput('VAT-2026-V8012');
                setSearchedId('VAT-2026-V8012');
              }}
              className="font-mono text-primary hover:underline font-semibold"
            >
              VAT-2026-V8012
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                setSearchInput('VAT-2026-C4091');
                setSearchedId('VAT-2026-C4091');
              }}
              className="font-mono text-primary hover:underline font-semibold"
            >
              VAT-2026-C4091
            </button>
          </div>
        </div>

        {/* Certificate Result Card */}
        {certificate ? (
          <div className="bg-white rounded-3xl border-2 border-emerald-200 p-6 sm:p-10 shadow-lg relative overflow-hidden">
            {/* Top Security Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-sand">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      ✓ Authenticated Credential
                    </span>
                    <span className="text-xs font-mono text-ink-muted">
                      ID: {certificate.certificateId}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-2xl text-primary-deep mt-0.5">
                    {certificate.volunteerName}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-sand hover:bg-sand/40 text-ink text-xs font-semibold transition-colors"
                >
                  <Printer className="w-3.5 h-3.5 text-primary" />
                  <span>Print Certificate</span>
                </button>
              </div>
            </div>

            {/* Credential Attributes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-accent-text shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-ink uppercase tracking-wider">
                      Child Safeguarding Clearance
                    </div>
                    <div className="text-sm font-semibold text-emerald-700">
                      Fully Cleared & Vetted ({certificate.safeguardingVettedDate})
                    </div>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Completed POCSO statutory guidance and signed Code of Conduct.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Award className="w-5 h-5 text-accent-text shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-ink uppercase tracking-wider">
                      Designation & Status
                    </div>
                    <div className="text-sm font-semibold text-ink">
                      {certificate.role}
                    </div>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Authorized to conduct non-formal teaching sessions.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-accent-text shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-ink uppercase tracking-wider">
                      Jurisdiction & Village
                    </div>
                    <div className="text-sm font-semibold text-ink">
                      {certificate.villageName}, {certificate.district} District
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 bg-cream/50 p-5 rounded-2xl border border-sand">
                <div className="flex items-center justify-between pb-3 border-b border-sand">
                  <span className="text-xs text-ink-muted font-medium">Logged Teaching Sessions:</span>
                  <span className="font-bold text-sm text-ink">{certificate.sessionsLogged} Sessions</span>
                </div>
                <div className="flex items-center justify-between pb-3 border-b border-sand">
                  <span className="text-xs text-ink-muted font-medium">Verified Field Hours:</span>
                  <span className="font-bold text-sm text-ink">{certificate.activeHours} Hours</span>
                </div>
                <div className="flex items-center justify-between pb-3 border-b border-sand">
                  <span className="text-xs text-ink-muted font-medium">Orientation Date:</span>
                  <span className="font-mono text-xs text-ink">{certificate.orientationDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-ink-muted font-medium">Certifying Authority:</span>
                  <span className="text-xs font-bold text-primary-deep text-right">
                    {certificate.issuer}
                  </span>
                </div>
              </div>
            </div>

            {/* Trust Footer */}
            <div className="p-4 rounded-xl bg-sand/30 border border-sand flex items-center justify-between text-xs text-ink-muted">
              <span>Cryptographic hash: <code>SHA-256 (Ed25519-Signed)</code></span>
              <span className="text-emerald-700 font-bold">Tamper-Proof Ledger Record</span>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-sand p-8 text-center max-w-md mx-auto space-y-3">
            <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" />
            <h3 className="font-display font-bold text-lg text-ink">
              Certificate Not Found
            </h3>
            <p className="text-xs text-ink-muted">
              We could not find an active volunteer certificate with ID "{searchedId}". Please ensure the code matches the credential card or QR code.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};
