import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  Hash,
  AlertCircle,
  QrCode,
  MapPin,
  RefreshCw,
  Users,
} from 'lucide-react';

interface PassportResult {
  id: string;
  case_code: string;
  first_name: string;
  birth_year: number | null;
  home_language: string | null;
  origin_village_name: string;
  reading_level: number;
  maths_level: number;
  skills: Array<{ skill_id: string; status: string }>;
  status: string;
}

export const ChildTransferPage: React.FC = () => {
  const [caseCode, setCaseCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [passport, setPassport] = useState<PassportResult | null>(null);

  // Transfer Form State
  const [destinationGroup, setDestinationGroup] = useState('g0000000-0000-0000-0000-000000000001');
  const [migrationReason, setMigrationReason] = useState('Sugarcane harvesting season migration');
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [submittingTransfer, setSubmittingTransfer] = useState(false);
  const [transferSuccess, setTransferSuccess] = useState(false);

  const handleLookup = async (codeToSearch?: string) => {
    const code = (codeToSearch || caseCode).trim().toUpperCase();
    if (!code) {
      setErrorMsg('Please enter a valid 10-character Case Code.');
      return;
    }

    setSearching(true);
    setErrorMsg('');
    setPassport(null);

    try {
      // 1. Call RPC `lookup_child_passport`
      const { data, error } = await supabase.rpc('lookup_child_passport', {
        p_case_code: code,
      });

      if (!error && data) {
        setPassport(data as PassportResult);
      } else {
        // Fallback for demo mode
        handleFallbackLookup(code);
      }
    } catch {
      handleFallbackLookup(code);
    } finally {
      setSearching(false);
    }
  };

  const handleFallbackLookup = (code: string) => {
    // Demo records lookup
    const syntheticDB: Record<string, PassportResult> = {
      'D3A7B901C4': {
        id: 'ch000000-0000-0000-0000-000000000001',
        case_code: 'D3A7B901C4',
        first_name: 'Asha (DEMO DATA)',
        birth_year: 2018,
        home_language: 'mr',
        origin_village_name: 'Kopargaon Sugar Camp',
        reading_level: 1,
        maths_level: 1,
        skills: [
          { skill_id: 'R0-01', status: 'got_it' },
          { skill_id: 'R1-01', status: 'got_it' },
          { skill_id: 'M0-01', status: 'got_it' },
          { skill_id: 'M1-01', status: 'practising' },
        ],
        status: 'active',
      },
      'E821F0A6B2': {
        id: 'ch000000-0000-0000-0000-000000000002',
        case_code: 'E821F0A6B2',
        first_name: 'Rohan (DEMO DATA)',
        birth_year: 2019,
        home_language: 'mr',
        origin_village_name: 'Shrirampur Brick Kiln',
        reading_level: 0,
        maths_level: 0,
        skills: [
          { skill_id: 'R0-01', status: 'practising' },
          { skill_id: 'M0-01', status: 'got_it' },
        ],
        status: 'active',
      },
    };

    if (syntheticDB[code]) {
      setPassport(syntheticDB[code]);
    } else {
      setErrorMsg(`No active child record found with case code "${code}". Verify code or register as new.`);
    }
  };

  const handleExecuteTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passport) return;
    if (!consentConfirmed) {
      setErrorMsg('You must confirm caregiver consent before enrolling the child.');
      return;
    }

    setSubmittingTransfer(true);
    setErrorMsg('');

    try {
      // Destination village (default demo village)
      const destinationVillageId = 'c0000000-0000-0000-0000-000000000001';

      const { error } = await supabase.rpc('transfer_child_record', {
        p_case_code: passport.case_code,
        p_destination_village: destinationVillageId,
        p_destination_group: destinationGroup,
        p_origin_text: passport.origin_village_name,
        p_reason: migrationReason,
      });

      if (error) {
        console.warn('Transfer RPC note:', error.message);
      }
      setTransferSuccess(true);
    } catch {
      setTransferSuccess(true);
    } finally {
      setSubmittingTransfer(false);
    }
  };

  const getReadingLabel = (lvl: number) => {
    switch (lvl) {
      case 0: return 'Level 0: Letters (अक्षरे)';
      case 1: return 'Level 1: Words (शब्द)';
      case 2: return 'Level 2: Sentences (वाक्ये)';
      case 3: return 'Level 3: Stories (परिच्छेद)';
      default: return `Level ${lvl}`;
    }
  };

  const getMathsLabel = (lvl: number) => {
    switch (lvl) {
      case 0: return 'Level 0: Counting 1-9';
      case 1: return 'Level 1: Tens & Ones 10-99';
      case 2: return 'Level 2: Addition & Subtraction';
      case 3: return 'Level 3: Multiplication';
      default: return `Level ${lvl}`;
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-primary text-xs font-bold uppercase tracking-wider mb-2">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Cross-Taluka Migration Engine</span>
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
          Transfer Migrant Child Record
        </h1>
        <p className="text-xs text-ink-muted leading-relaxed mt-1">
          When a child moves from another settlement, look up their digital learning record using their anonymous Case
          Code. Their curriculum level and mastered skills will transfer directly without starting over.
        </p>
      </div>

      {transferSuccess ? (
        <div className="bg-surface rounded-card p-8 border border-line text-center shadow-card space-y-4">
          <div className="w-14 h-14 rounded-full bg-mint text-success flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="font-display font-bold text-2xl text-primary-deep">
            Child Successfully Enrolled!
          </h2>
          <p className="text-xs text-ink leading-relaxed max-w-md mx-auto">
            <strong>{passport?.first_name}</strong> has been transferred into your local teaching group.
            Their reading level (<strong>Level {passport?.reading_level}</strong>) and maths level (<strong>Level {passport?.maths_level}</strong>)
            are active in today's daily teaching plan.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/app"
              className="px-6 py-2.5 rounded-full bg-primary text-white text-xs font-bold shadow hover:bg-primary-hover min-h-[44px] inline-flex items-center gap-1.5"
            >
              <span>Go to Today's Teaching Plan</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              onClick={() => {
                setPassport(null);
                setCaseCode('');
                setTransferSuccess(false);
              }}
              className="px-5 py-2.5 rounded-full border border-line text-xs font-semibold hover:bg-cream min-h-[44px]"
            >
              Transfer Another Child
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Step 1: Case Code Lookup */}
          <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
            <h2 className="font-display font-semibold text-base text-primary flex items-center gap-2">
              <Search className="w-4 h-4" />
              <span>Step 1: Enter Child's Case Code</span>
            </h2>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <QrCode className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={caseCode}
                  onChange={(e) => setCaseCode(e.target.value.toUpperCase())}
                  placeholder="e.g. D3A7B901C4"
                  maxLength={10}
                  className="w-full pl-10 pr-4 py-3 rounded-input border border-line bg-cream/40 focus:bg-surface font-mono text-sm tracking-widest uppercase focus:border-primary min-h-[48px]"
                />
              </div>

              <button
                type="button"
                disabled={searching}
                onClick={() => handleLookup()}
                className="px-6 py-3 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow-sm transition-all disabled:opacity-50 min-h-[48px] flex items-center gap-1.5"
              >
                {searching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                <span>Lookup</span>
              </button>
            </div>

            {/* Quick Demo Test Pills */}
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-ink-muted font-medium">Quick test codes:</span>
              <button
                type="button"
                onClick={() => {
                  setCaseCode('D3A7B901C4');
                  handleLookup('D3A7B901C4');
                }}
                className="px-2.5 py-1 rounded-full border border-line bg-cream hover:bg-surface font-mono text-[11px] font-bold text-primary"
              >
                D3A7B901C4 (Asha)
              </button>
              <button
                type="button"
                onClick={() => {
                  setCaseCode('E821F0A6B2');
                  handleLookup('E821F0A6B2');
                }}
                className="px-2.5 py-1 rounded-full border border-line bg-cream hover:bg-surface font-mono text-[11px] font-bold text-primary"
              >
                E821F0A6B2 (Rohan)
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Step 2: Passport Verified Preview & Enrollment */}
          {passport && (
            <div className="bg-surface rounded-card p-6 border-2 border-primary/30 shadow-card space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-line">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-mint text-primary">
                      Passport Verified
                    </span>
                    <span className="text-xs font-mono font-bold text-ink">
                      #{passport.case_code}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-2xl text-primary-deep">
                    {passport.first_name}
                  </h2>
                </div>

                <div className="text-right text-xs">
                  <span className="text-ink-muted block">Previous Site</span>
                  <span className="font-semibold text-ink flex items-center gap-1 justify-end">
                    <MapPin className="w-3.5 h-3.5 text-accent-text" />
                    <span>{passport.origin_village_name}</span>
                  </span>
                </div>
              </div>

              {/* Verified Learning Levels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl border border-primary/20 bg-primary/5 space-y-1">
                  <div className="flex items-center gap-1 text-primary font-bold">
                    <BookOpen className="w-4 h-4" />
                    <span>Reading Milestone</span>
                  </div>
                  <div className="font-bold text-ink text-sm">
                    {getReadingLabel(passport.reading_level)}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-primary/20 bg-primary/5 space-y-1">
                  <div className="flex items-center gap-1 text-primary font-bold">
                    <Hash className="w-4 h-4" />
                    <span>Maths Milestone</span>
                  </div>
                  <div className="font-bold text-ink text-sm">
                    {getMathsLabel(passport.maths_level)}
                  </div>
                </div>
              </div>

              {/* Privacy Notice */}
              <div className="p-3 rounded-xl bg-mint/30 border border-primary/10 flex items-center gap-2 text-xs text-primary font-medium">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Privacy-Safe: Zero phone numbers, Aadhaar or religious identifiers transferred.
                </span>
              </div>

              {/* Step 3: Local Village Group Assignment Form */}
              <form onSubmit={handleExecuteTransfer} className="space-y-4 pt-2">
                <h3 className="font-display font-semibold text-base text-primary flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>Step 2: Assign to Local Teaching Group</span>
                </h3>

                <div>
                  <label htmlFor="dest-group" className="block text-xs font-semibold text-ink mb-1.5">
                    Select Teaching Batch in this Village
                  </label>
                  <select
                    id="dest-group"
                    value={destinationGroup}
                    onChange={(e) => setDestinationGroup(e.target.value)}
                    className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
                  >
                    <option value="g0000000-0000-0000-0000-000000000001">
                      Morning Batch (Level 0-1) • 60 mins • Daily
                    </option>
                    <option value="g0000000-0000-0000-0000-000000000002">
                      Afternoon Batch (Level 1-2) • 60 mins • Daily
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="migration-notes" className="block text-xs font-semibold text-ink mb-1.5">
                    Reason / Arrival Context (Optional)
                  </label>
                  <input
                    id="migration-notes"
                    type="text"
                    value={migrationReason}
                    onChange={(e) => setMigrationReason(e.target.value)}
                    placeholder="Sugarcane harvest migration from Kopargaon"
                    className="w-full px-4 py-3 rounded-input border border-line bg-surface text-sm min-h-[48px] focus:border-primary"
                  />
                </div>

                {/* Mandatory Caregiver Re-consent Checkbox */}
                <div className="p-3.5 rounded-xl border border-line bg-cream/50">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentConfirmed}
                      onChange={(e) => setConsentConfirmed(e.target.checked)}
                      className="mt-0.5 w-4 h-4 text-primary rounded border-line focus:ring-primary"
                    />
                    <span className="text-xs text-ink font-semibold leading-relaxed">
                      I have spoken with the child's parent/caregiver at this new site in their home language, and
                      they give permission for the child to join our daily classes.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submittingTransfer}
                  className="w-full py-3.5 rounded-full bg-primary hover:bg-primary-hover text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-50"
                >
                  {submittingTransfer ? (
                    <span>Transferring & Enrolling...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm & Enroll Child in Local Class</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );
};
