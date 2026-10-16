import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ArrowLeft, CheckCircle2, Award } from 'lucide-react';

export const BaselineCheckPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [readingLevel, setReadingLevel] = useState<number>(1);
  const [mathsLevel, setMathsLevel] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const childId = id || 'demo-child-1';
      await supabase.from('assessments').insert([
        {
          id: crypto.randomUUID(),
          child_id: childId,
          subject: 'reading',
          level: readingLevel,
          kind: 'recheck',
        },
        {
          id: crypto.randomUUID(),
          child_id: childId,
          subject: 'maths',
          level: mathsLevel,
          kind: 'recheck',
        },
      ]);
      navigate(`/app/children/${id}`);
    } catch {
      navigate(`/app/children/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        onClick={() => navigate(`/app/children/${id}`)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Child Profile</span>
      </button>

      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-primary-deep">
          4-Week Milestone Re-check
        </h1>
        <p className="text-xs text-ink-muted">
          5-minute check: tap the highest level the child completes easily without hesitation.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Reading Ladder */}
        <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
          <h2 className="font-display font-semibold text-lg text-primary flex items-center gap-2">
            <Award className="w-5 h-5 text-accent-text" />
            <span>Reading Ladder</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { lvl: 0, title: 'L0: Letters', desc: 'Letter recognition' },
              { lvl: 1, title: 'L1: Words', desc: 'Read 2-3 letter words' },
              { lvl: 2, title: 'L2: Sentences', desc: 'Read short sentence' },
              { lvl: 3, title: 'L3: Story', desc: 'Read short story' },
            ].map((item) => (
              <button
                key={item.lvl}
                type="button"
                onClick={() => setReadingLevel(item.lvl)}
                className={`p-3 rounded-xl border text-left transition-all min-h-[64px] ${
                  readingLevel === item.lvl
                    ? 'border-primary bg-mint text-primary font-bold shadow-sm'
                    : 'border-line bg-surface hover:bg-cream text-ink'
                }`}
              >
                <div className="text-xs font-semibold">{item.title}</div>
                <div className="text-[10px] text-ink-muted mt-0.5">{item.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Maths Ladder */}
        <div className="bg-surface rounded-card p-6 border border-line shadow-card space-y-4">
          <h2 className="font-display font-semibold text-lg text-primary flex items-center gap-2">
            <Award className="w-5 h-5 text-accent-text" />
            <span>Maths Ladder</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { lvl: 0, title: 'L0: 1 to 9', desc: 'Count to 9' },
              { lvl: 1, title: 'L1: 10 to 99', desc: 'Tens & ones' },
              { lvl: 2, title: 'L2: Addition', desc: 'Add & subtract' },
              { lvl: 3, title: 'L3: Operations', desc: 'Multiply/divide' },
            ].map((item) => (
              <button
                key={item.lvl}
                type="button"
                onClick={() => setMathsLevel(item.lvl)}
                className={`p-3 rounded-xl border text-left transition-all min-h-[64px] ${
                  mathsLevel === item.lvl
                    ? 'border-primary bg-mint text-primary font-bold shadow-sm'
                    : 'border-line bg-surface hover:bg-cream text-ink'
                }`}
              >
                <div className="text-xs font-semibold">{item.title}</div>
                <div className="text-[10px] text-ink-muted mt-0.5">{item.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-4 rounded-full bg-primary hover:bg-primary-hover text-white font-bold text-sm shadow-md transition-all min-h-[48px] flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>{submitting ? 'Recording Re-check...' : 'Save Updated Level'}</span>
        </button>
      </form>
    </div>
  );
};
