import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Play, RefreshCw, BookOpen, Clock, Sparkles, CheckCircle2 } from 'lucide-react';

interface BlockItem {
  id: string;
  block: string;
  minutes: number;
  lessonId: string;
  lessonTitle: string;
  materials: string;
  note?: string;
}

export const PlanOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [blocks, setBlocks] = useState<BlockItem[]>([
    {
      id: 'b1',
      block: 'Welcome & Song',
      minutes: 5,
      lessonId: 'WELCOME-01',
      lessonTitle: 'Circle Song & Greeting Ritual',
      materials: 'None (voices and hand clapping)',
    },
    {
      id: 'b2',
      block: 'Warm-up Game',
      minutes: 10,
      lessonId: 'WARMUP-01',
      lessonTitle: 'Counting Claps & Rhythm Jump',
      materials: 'None (open ground)',
    },
    {
      id: 'b3',
      block: 'Reading (R1-01)',
      minutes: 15,
      lessonId: 'R1-01-A',
      lessonTitle: 'Read Two-Letter Words',
      materials: 'Slates and chalk',
    },
    {
      id: 'b4',
      block: 'Maths (M1-02)',
      minutes: 15,
      lessonId: 'M1-02-A',
      lessonTitle: 'Make Tens with Stones',
      materials: '30 small stones per pair',
    },
    {
      id: 'b5',
      block: 'Pair Practice',
      minutes: 10,
      lessonId: 'PRACTICE-01',
      lessonTitle: 'Pair Buddy Reading & Catch-up',
      materials: 'Slates',
    },
    {
      id: 'b6',
      block: 'Wrap-up & Exit Check',
      minutes: 5,
      lessonId: 'WRAPUP-01',
      lessonTitle: 'One Thing I Learned Today',
      materials: 'None',
    },
  ]);

  const [swapModalBlockId, setSwapModalBlockId] = useState<string | null>(null);

  const handleSwap = (blockId: string) => {
    setBlocks((prev) =>
      prev.map((b) => {
        if (b.id === blockId) {
          if (b.lessonId === 'R1-01-A') {
            return {
              ...b,
              lessonId: 'R1-01-B',
              lessonTitle: 'Step and Slide Word Blending (Variant B)',
              note: 'Swapped by volunteer to physical stepping variant.',
            };
          }
          if (b.lessonId === 'M1-02-A') {
            return {
              ...b,
              lessonId: 'M1-02-B',
              lessonTitle: 'Bundles of Ten Sticks (Variant B)',
              note: 'Swapped by volunteer to stick bundles variant.',
            };
          }
        }
        return b;
      })
    );
    setSwapModalBlockId(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/app')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Today</span>
        </button>

        <span className="text-xs text-ink-muted font-medium">60 Minute Session</span>
      </div>

      {/* First-Week Volunteer Coaching Banner per Section 8.7 */}
      <div className="bg-mint/80 rounded-2xl p-4 border border-primary/20 flex items-start gap-3 shadow-sm">
        <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="text-xs text-primary leading-relaxed">
          <span className="font-bold block mb-0.5">Volunteer First-Week Tip:</span>
          <span>
            Praise effort over correctness. If the group is noisy, start with two slow claps instead of shouting.
            Keep children paired up so everyone participates actively.
          </span>
        </div>
      </div>

      {/* Materials Bring Summary */}
      <div className="bg-surface rounded-card p-5 border border-line shadow-card flex items-start gap-3">
        <BookOpen className="w-5 h-5 text-accent-text shrink-0 mt-0.5" />
        <div className="text-xs">
          <span className="font-bold text-accent-text uppercase block mb-1">
            {t('plan.bring')} (Combined Checklist)
          </span>
          <p className="text-ink leading-relaxed">
            30 small stones or seeds, slates and chalk (or sticks for drawing in ground).
          </p>
        </div>
      </div>

      {/* Ordered Timeline of 6 Blocks */}
      <div className="space-y-3">
        <h2 className="font-display font-semibold text-lg text-primary-deep">
          Session Rhythm & Blocks
        </h2>

        {blocks.map((b, i) => (
          <div
            key={b.id}
            className="bg-surface rounded-2xl p-4 border border-line flex items-center justify-between shadow-sm hover:border-primary/30 transition-colors"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-primary">#{i + 1} {b.block}</span>
                <span className="text-[11px] text-ink-muted font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {b.minutes} min
                </span>
              </div>
              <div className="font-semibold text-sm text-ink">{b.lessonTitle}</div>
              <div className="text-xs text-ink-muted">Materials: {b.materials}</div>
              {b.note && (
                <div className="text-[11px] text-accent-text font-medium italic mt-0.5">
                  • {b.note}
                </div>
              )}
            </div>

            {(b.lessonId.startsWith('R1-') || b.lessonId.startsWith('M1-')) && (
              <button
                onClick={() => setSwapModalBlockId(b.id)}
                className="px-3 py-1.5 rounded-full border border-line bg-cream hover:bg-surface text-xs font-semibold text-ink flex items-center gap-1 min-h-[36px]"
              >
                <RefreshCw className="w-3 h-3 text-primary" />
                <span>{t('plan.swap')}</span>
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Start Teaching Primary CTA */}
      <div className="pt-2">
        <Link
          to="/app/teach/demo-plan-id"
          className="w-full py-4 rounded-full bg-primary hover:bg-primary-hover text-white font-bold text-sm shadow-md transition-all min-h-[48px] flex items-center justify-center gap-2"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>{t('plan.startTeaching')}</span>
        </Link>
      </div>

      {/* Swap Confirmation Modal */}
      {swapModalBlockId && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-surface rounded-card p-6 max-w-md w-full border border-line shadow-raised space-y-4">
            <h3 className="font-display font-bold text-lg text-primary-deep">
              Swap Activity for this Block
            </h3>
            <p className="text-xs text-ink-muted">
              Choose an approved alternate activity (Variant B) for the same curriculum skill.
            </p>

            <div className="p-4 rounded-xl bg-cream border border-line text-xs space-y-1">
              <span className="font-bold text-primary block">Variant B Alternate Activity</span>
              <p className="text-ink">
                Kinesthetic movement and physical stepping variation targeting identical learning goals.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setSwapModalBlockId(null)}
                className="flex-1 py-2.5 rounded-full border border-line text-xs font-semibold hover:bg-cream"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSwap(swapModalBlockId)}
                className="flex-1 py-2.5 rounded-full bg-primary text-white text-xs font-semibold hover:bg-primary-hover shadow"
              >
                <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />
                Apply Swap
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
