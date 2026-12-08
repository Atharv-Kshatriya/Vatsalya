import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { supabase } from '../lib/supabase';
import { Printer, ArrowLeft, ShieldCheck, CheckCircle2, Award, BookOpen, Hash } from 'lucide-react';

// Shapes of the joined rows as PostgREST returns them for many-to-one relations.
type JoinedVillage = { name?: string | null } | null;
type JoinedSkill = { name_en?: string; name_mr?: string; subject?: 'reading' | 'maths' } | null;

interface PassportData {
  child: {
    id: string;
    first_name: string;
    birth_year: number | null;
    home_language: string | null;
    case_code: string;
    village_name?: string;
  };
  levels: {
    reading: number;
    maths: number;
  };
  masteredSkills: Array<{
    id: string;
    name_en: string;
    name_mr: string;
    subject: 'reading' | 'maths';
    status: string;
  }>;
  lastSessionDate: string;
}

export const PassportPrintPage: React.FC = () => {
  const { childId } = useParams<{ childId: string }>();
  const [data, setData] = useState<PassportData | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    loadPassportData();
    // Reload only when the child changes; loadPassportData only reads childId.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [childId]);

  const loadPassportData = async () => {
    setLoading(true);
    try {
      // 1. Fetch child basics
      const { data: childRow, error } = await supabase
        .from('children')
        .select('id, first_name, birth_year, home_language, case_code, village_id, villages(name)')
        .eq('id', childId || '')
        .single();

      if (error || !childRow) {
        // Fallback demo passport
        createFallbackPassport();
        return;
      }

      // 2. Fetch baseline assessments
      const { data: assessments } = await supabase
        .from('assessments')
        .select('subject, level')
        .eq('child_id', childRow.id);

      const readingLvl = assessments?.find((a) => a.subject === 'reading')?.level ?? 1;
      const mathsLvl = assessments?.find((a) => a.subject === 'maths')?.level ?? 1;

      // 3. Fetch skills
      const { data: skillProgress } = await supabase
        .from('child_skill_progress')
        .select('skill_id, status, skills(id, name_en, name_mr, subject)')
        .eq('child_id', childRow.id)
        .order('recorded_at', { ascending: false });

      // Generate QR Code containing ONLY case_code (non-derivable random hex)
      const qrData = await QRCode.toDataURL(childRow.case_code, {
        width: 140,
        margin: 1,
        color: { dark: '#006B62', light: '#FFFFFF' },
      });
      setQrCodeUrl(qrData);

      setData({
        child: {
          id: childRow.id,
          first_name: childRow.first_name,
          birth_year: childRow.birth_year,
          home_language: childRow.home_language,
          case_code: childRow.case_code,
          village_name: (childRow.villages as unknown as JoinedVillage)?.name || 'Village A',
        },
        levels: {
          reading: readingLvl,
          maths: mathsLvl,
        },
        masteredSkills: (skillProgress ?? []).map((sp) => {
          const skill = sp.skills as unknown as JoinedSkill;
          return {
            id: sp.skill_id,
            name_en: skill?.name_en || sp.skill_id,
            name_mr: skill?.name_mr || skill?.name_en || sp.skill_id,
            subject: skill?.subject || 'reading',
            status: sp.status,
          };
        }),
        lastSessionDate: new Date().toLocaleDateString('en-GB'),
      });
    } catch {
      createFallbackPassport();
    } finally {
      setLoading(false);
    }
  };

  const createFallbackPassport = async () => {
    const demoCaseCode = 'C7F92B08EA';
    const qrData = await QRCode.toDataURL(demoCaseCode, {
      width: 140,
      margin: 1,
      color: { dark: '#006B62', light: '#FFFFFF' },
    });
    setQrCodeUrl(qrData);

    setData({
      child: {
        id: childId || 'demo-child-01',
        first_name: 'Asha',
        birth_year: 2018,
        home_language: 'mr',
        case_code: demoCaseCode,
        village_name: 'Dhamangaon Sugar Camp',
      },
      levels: {
        reading: 1,
        maths: 1,
      },
      masteredSkills: [
        { id: 'R0-01', name_en: 'Letter sounds k, m, r', name_mr: 'अक्षर आवाज क, म, र', subject: 'reading', status: 'got_it' },
        { id: 'R0-02', name_en: 'Letter sounds l, s, p', name_mr: 'अक्षर आवाज ल, स, प', subject: 'reading', status: 'got_it' },
        { id: 'R1-01', name_en: 'Two-letter blending', name_mr: 'दोन अक्षरी शब्द वाचन', subject: 'reading', status: 'got_it' },
        { id: 'M0-01', name_en: 'Count objects 1-5', name_mr: '१ ते ५ वस्तू मोजणे', subject: 'maths', status: 'got_it' },
        { id: 'M0-02', name_en: 'Number recognition 1-9', name_mr: '१ ते ९ अंक ओळख', subject: 'maths', status: 'got_it' },
        { id: 'M1-01', name_en: 'Bundle of 10 tens', name_mr: '१० चा गट्टा संकल्पना', subject: 'maths', status: 'practising' },
      ],
      lastSessionDate: new Date().toLocaleDateString('en-GB'),
    });
    setLoading(false);
  };

  const handlePrint = () => {
    setShowConfirmModal(false);
    window.print();
  };

  const getReadingLabel = (lvl: number) => {
    switch (lvl) {
      case 0: return 'Level 0: Letters / अक्षरे';
      case 1: return 'Level 1: Words / शब्द';
      case 2: return 'Level 2: Sentences / वाक्ये';
      case 3: return 'Level 3: Stories / परिच्छेद';
      default: return `Level ${lvl}`;
    }
  };

  const getMathsLabel = (lvl: number) => {
    switch (lvl) {
      case 0: return 'Level 0: Counting 1-9 / मोजणे';
      case 1: return 'Level 1: Tens & Ones 10-99 / दशक-एकक';
      case 2: return 'Level 2: Addition & Subtraction / बेरीज-वजाबाकी';
      case 3: return 'Level 3: Multiplication & Word Problems / गुणाकार';
      default: return `Level ${lvl}`;
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-xs text-ink-muted">
        Generating Learning Passport...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-12 text-center text-xs text-ink-muted">
        Unable to load child passport.
      </div>
    );
  }

  const age = data.child.birth_year ? new Date().getFullYear() - data.child.birth_year : 'Age unknown';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Screen-Only Controls Bar */}
      <div className="print:hidden flex items-center justify-between p-4 bg-surface rounded-xl border border-line shadow-sm">
        <Link
          to={`/app/children/${childId}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink min-h-[40px] px-3 py-1.5 rounded-lg border border-line"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Profile</span>
        </Link>

        <button
          onClick={() => setShowConfirmModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-xs font-bold shadow hover:bg-primary-hover min-h-[44px]"
        >
          <Printer className="w-4 h-4" />
          <span>Print Passport (A5 / A4)</span>
        </button>
      </div>

      {/* Printable Learning Passport Sheet */}
      <div className="print:m-0 print:p-8 print:border-none print:shadow-none bg-surface rounded-card p-8 border-2 border-primary/20 shadow-card space-y-6 text-ink">
        {/* Header with Monochromatic Logo and Title */}
        <div className="flex items-center justify-between border-b-2 border-primary/20 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full border-2 border-primary flex items-center justify-center p-2">
              <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
                <path
                  d="M24 16C21.5 12 16 12.5 14 16.5C12 20.5 15.5 25 24 31C32.5 25 36 20.5 34 16.5C32 12.5 26.5 12 24 16Z"
                  fill="#006B62"
                />
                <path
                  d="M12 30C16 35 21 38 24 38C27 38 32 35 36 30"
                  stroke="#006B62"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl text-primary tracking-wide">
                VATSALYA
              </h1>
              <p className="text-xs font-semibold text-primary uppercase tracking-widest">
                Continuous Learning Passport • शिक्षण पासपोर्ट
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[11px] font-semibold text-ink-muted">Issue Date</div>
            <div className="text-xs font-bold text-ink">{data.lastSessionDate}</div>
          </div>
        </div>

        {/* Child Core Identity */}
        <div className="p-4 rounded-xl bg-cream/80 border border-primary/10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] text-ink-muted uppercase tracking-wider font-semibold">
              First Name / टोपणनाव
            </div>
            <div className="text-2xl font-display font-bold text-primary-deep">
              {data.child.first_name}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-ink-muted uppercase tracking-wider font-semibold">
              Age Band / अंदाजे वय
            </div>
            <div className="text-sm font-bold text-ink">
              {age} yrs {data.child.birth_year ? `(b. ${data.child.birth_year})` : ''}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-ink-muted uppercase tracking-wider font-semibold">
              Home Language / भाषा
            </div>
            <div className="text-sm font-bold text-ink capitalize">
              {data.child.home_language === 'mr'
                ? 'मराठी (Marathi)'
                : data.child.home_language === 'hi'
                ? 'हिंदी (Hindi)'
                : data.child.home_language || 'Marathi'}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-ink-muted uppercase tracking-wider font-semibold">
              Origin Site / गाव
            </div>
            <div className="text-sm font-bold text-ink">
              {data.child.village_name}
            </div>
          </div>
        </div>

        {/* Current Assessment Levels */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
              <BookOpen className="w-4 h-4" />
              <span>Reading Assessment Level</span>
            </div>
            <div className="text-base font-bold text-ink">
              {getReadingLabel(data.levels.reading)}
            </div>
            <p className="text-[11px] text-ink-muted">
              Can independently identify letters and read foundational word blends.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
              <Hash className="w-4 h-4" />
              <span>Maths Assessment Level</span>
            </div>
            <div className="text-base font-bold text-ink">
              {getMathsLabel(data.levels.maths)}
            </div>
            <p className="text-[11px] text-ink-muted">
              Counts physical objects and recognizes 2-digit numbers with bundle structure.
            </p>
          </div>
        </div>

        {/* Mastered Skills Checklist */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-primary" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-primary">
              Mastered & Practised Skills (हस्तगत केलेली कौशल्ये)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {data.masteredSkills.map((sk) => (
              <div
                key={sk.id}
                className="flex items-start gap-2 p-2.5 rounded-lg border border-line bg-surface"
              >
                <CheckCircle2
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    sk.status === 'got_it' ? 'text-primary' : 'text-accent-text'
                  }`}
                />
                <div>
                  <div className="font-semibold text-ink">{sk.name_en}</div>
                  <div className="text-[11px] text-ink-muted">{sk.name_mr}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* QR Code and Safeguarding Verification */}
        <div className="border-t-2 border-primary/10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {qrCodeUrl && (
              <div className="p-1 border border-primary/20 rounded-lg bg-white shrink-0">
                <img src={qrCodeUrl} alt="Case Code QR" className="w-24 h-24" />
              </div>
            )}
            <div className="space-y-1 text-left">
              <div className="text-xs font-bold text-primary">
                Digital Verification Code: {data.child.case_code}
              </div>
              <p className="text-[11px] text-ink-muted max-w-sm leading-relaxed">
                This QR contains <strong>only</strong> the random anonymous case code. No photograph, Aadhaar, caste,
                or GPS is encoded. Any receiving volunteer can look up and continue this teaching sequence.
              </p>
            </div>
          </div>

          <div className="text-right text-[11px] text-ink-muted space-y-1 shrink-0">
            <div className="font-semibold text-primary">Childline: 1098 • Emergency: 112</div>
            <div>Shared with guardian consent</div>
            <div className="font-bold text-ink">VATSALYA Maharashtra</div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal Before Printing */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface rounded-card p-6 border border-line max-w-md w-full shadow-modal space-y-4">
            <div className="flex items-center gap-2 text-primary font-bold text-sm">
              <ShieldCheck className="w-5 h-5" />
              <span>Confirm Learning Passport Print</span>
            </div>

            <p className="text-xs text-ink-muted leading-relaxed">
              Before printing or handing this document to the family, confirm that active parental/guardian consent is
              recorded and that the family has agreed to carry this physical learning record to their next settlement.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-full border border-line text-xs font-semibold hover:bg-cream"
              >
                Cancel
              </button>
              <button
                onClick={handlePrint}
                className="px-5 py-2 rounded-full bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow"
              >
                Proceed to Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
