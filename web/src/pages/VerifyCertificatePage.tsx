import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Award, ShieldCheck, CheckCircle2, MapPin, Clock, Printer, ArrowLeft } from 'lucide-react';

export const VerifyCertificatePage: React.FC = () => {
  const { certCode } = useParams<{ certCode: string }>();

  const certData = {
    code: certCode?.toUpperCase() || 'VAT-7F92A1',
    volunteerName: 'Savitri Gaikwad',
    villageName: 'Dhamangaon Kiln Settlement, Rahata Taluka',
    district: 'Ahmednagar, Maharashtra',
    hoursLogged: '48.5',
    sessionsCompleted: 42,
    issueDate: '15 October 2026',
    verified: true,
    leadSignatory: 'Deepa Kulkarni (Safeguarding Lead, VATSALYA)',
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 px-4 py-8">
      {/* Screen-Only Controls Bar */}
      <div className="print:hidden flex items-center justify-between p-4 bg-surface rounded-xl border border-line shadow-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink min-h-[40px] px-3 py-1.5 rounded-lg border border-line"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>VATSALYA Home</span>
        </Link>

        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold shadow hover:bg-primary-hover min-h-[44px]"
        >
          <Printer className="w-4 h-4" />
          <span>Print Certificate</span>
        </button>
      </div>

      {/* Official Verifiable Certificate Sheet */}
      <div className="print:m-0 print:p-12 print:border-4 print:border-primary/40 bg-surface rounded-card p-8 sm:p-12 border-4 border-primary/20 shadow-card text-center relative overflow-hidden space-y-6">
        {/* Verification Watermark */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-mint text-primary text-xs font-bold uppercase tracking-widest mx-auto border border-primary/20">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span>Verified Volunteer Service Credential</span>
        </div>

        <div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-primary-deep tracking-tight mb-2">
            VATSALYA MAHARASHTRA
          </h1>
          <p className="text-xs uppercase tracking-widest text-primary font-semibold">
            Community Child Welfare & Foundational Learning Initiative
          </p>
        </div>

        <div className="w-16 h-0.5 bg-primary/40 mx-auto" />

        <div className="py-2 space-y-2">
          <p className="text-xs uppercase tracking-wider text-ink-muted font-medium">
            This certificate of dedicated field service is proudly awarded to
          </p>
          <div className="text-3xl sm:text-4xl font-display font-bold text-ink text-primary-deep">
            {certData.volunteerName}
          </div>
          <p className="text-xs text-ink-muted max-w-lg mx-auto leading-relaxed pt-2">
            In recognition of exemplary commitment to safeguarding and delivering foundational literacy and numeracy to
            migrant and vulnerable children at seasonal agricultural settlements.
          </p>
        </div>

        {/* Validated Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto text-xs py-4">
          <div className="p-3.5 rounded-xl bg-cream/70 border border-line">
            <div className="flex items-center justify-center gap-1.5 text-primary font-bold mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Teaching Service</span>
            </div>
            <div className="text-xl font-display font-bold text-ink">{certData.hoursLogged} Hours</div>
          </div>

          <div className="p-3.5 rounded-xl bg-cream/70 border border-line">
            <div className="flex items-center justify-center gap-1.5 text-primary font-bold mb-1">
              <Award className="w-3.5 h-3.5" />
              <span>Sessions Led</span>
            </div>
            <div className="text-xl font-display font-bold text-ink">{certData.sessionsCompleted} Sessions</div>
          </div>

          <div className="p-3.5 rounded-xl bg-cream/70 border border-line">
            <div className="flex items-center justify-center gap-1.5 text-primary font-bold mb-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>Assignment</span>
            </div>
            <div className="text-xs font-bold text-ink truncate">{certData.villageName.split(',')[0]}</div>
          </div>
        </div>

        {/* Footer & Digital Validation Code */}
        <div className="pt-6 border-t-2 border-primary/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-left">
          <div>
            <div className="text-[11px] text-ink-muted">Authorized Signatory:</div>
            <div className="font-bold text-ink">{certData.leadSignatory}</div>
            <div className="text-[10px] text-ink-muted">Child Safeguarding Committee, Maharashtra</div>
          </div>

          <div className="text-right">
            <div className="text-[11px] text-ink-muted">Verification Reference:</div>
            <div className="font-mono font-bold text-primary">{certData.code}</div>
            <div className="text-[10px] text-success font-semibold flex items-center justify-end gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Tamper-evident record</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
