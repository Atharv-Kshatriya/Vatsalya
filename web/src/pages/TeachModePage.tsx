import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Play,
  Pause,
  RotateCcw,
  HelpCircle,
  ShieldAlert,
  MessageSquare,
} from 'lucide-react';

export const TeachModePage: React.FC = () => {
  const { planId } = useParams<{ planId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stuckSheetOpen, setStuckSheetOpen] = useState(false);

  // Lesson blocks mock data (in real app, read from Dexie/plan)
  const blocks = [
    {
      name: 'Welcome & Norms',
      minutes: 5,
      lessonTitle: 'Circle Song & Greeting Ritual',
      steps: [
        { minutes: 2, doText: 'Gather children in a cheerful circle; sing greeting song.', sayText: 'Namaste friends! Welcome to our learning circle.' },
        { minutes: 2, doText: 'Take attendance with high-fives.', sayText: 'Answer with a big smile when you hear your name.' },
        { minutes: 1, doText: 'Review norms: we listen, we try, we help.', sayText: 'Today we listen, we try our best, and we help our friends.' },
      ],
      tips: 'Make sure every child feels seen and welcomed.',
      ifStruggling: 'Sit next to quiet children.',
    },
    {
      name: 'Reading Block (R1-01)',
      minutes: 15,
      lessonTitle: 'Read Two-Letter Words',
      steps: [
        { minutes: 3, doText: 'Show 3 two-letter word cards on slate.', sayText: 'See the two letters sitting side by side.' },
        { minutes: 4, doText: 'Slide finger under letters and blend sounds together.', sayText: 'Say each letter, then slide them together: K...a... Ka!' },
        { minutes: 4, doText: 'Children trace on slates and read aloud in pairs.', sayText: 'Slide your finger under the word as you read.' },
        { minutes: 4, doText: 'Quick check reading 2 words each.', sayText: 'Read these two words for me.' },
      ],
      tips: 'Keep the slide continuous: don’t stop the sound between letters.',
      ifStruggling: 'Elongate the first sound until the second starts.',
    },
    {
      name: 'Maths Block (M1-02)',
      minutes: 15,
      lessonTitle: 'Make Tens with Stones',
      steps: [
        { minutes: 3, doText: 'Show 10 stones and count them aloud together.', sayText: 'This is one group of ten.' },
        { minutes: 4, doText: 'Children make their own piles of 10 from a heap.', sayText: 'How many piles of ten do you have?' },
        { minutes: 4, doText: 'Show 2 piles and 3 loose stones. Write 23 on slate.', sayText: 'Two tens and three ones. That is twenty-three.' },
        { minutes: 4, doText: 'Clap game: say 17, kids show stones.', sayText: 'Show me seventeen!' },
      ],
      tips: 'If children are shy, start with a counting song.',
      ifStruggling: 'Stay with 10 to 20 and use fewer stones.',
    },
    {
      name: 'Wrap-up & Exit Check',
      minutes: 5,
      lessonTitle: 'One Thing I Learned Today',
      steps: [
        { minutes: 2, doText: 'Each child shares one new thing learned.', sayText: 'What is one new thing you learned today?' },
        { minutes: 2, doText: 'Praise effort and teamwork.', sayText: 'You all tried hard and helped each other.' },
        { minutes: 1, doText: 'Farewell chant and preview tomorrow.', sayText: 'Tomorrow we will count up to 50! See you tomorrow.' },
      ],
      tips: 'End on an affirming high note.',
      ifStruggling: 'Allow children to show on slate instead of speaking.',
    },
  ];

  const currentBlock = blocks[currentBlockIndex];
  const currentStep = currentBlock.steps[currentStepIndex];

  // Step countdown timer (scaled)
  const [secondsLeft, setSecondsLeft] = useState(currentStep.minutes * 60);
  const [timerRunning, setTimerRunning] = useState(true);

  useEffect(() => {
    setSecondsLeft(currentStep.minutes * 60);
    setTimerRunning(true);
  }, [currentBlockIndex, currentStepIndex, currentStep.minutes]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, secondsLeft]);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleNextStep = () => {
    if (currentStepIndex < currentBlock.steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else if (currentBlockIndex < blocks.length - 1) {
      setCurrentBlockIndex(currentBlockIndex + 1);
      setCurrentStepIndex(0);
    } else {
      // Completed all steps -> move to Quick Log
      navigate(`/app/log/${planId || 'demo-session'}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Top Navigation & Status */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/app')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Teach Mode</span>
        </button>

        <span className="text-xs font-bold px-3 py-1 rounded-full bg-mint text-primary">
          {currentBlock.name}
        </span>
      </div>

      {/* Main Teach Card */}
      <div className="bg-surface rounded-card p-6 sm:p-8 border-2 border-primary/20 shadow-raised space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-line">
          <div>
            <span className="text-xs font-semibold text-accent-text uppercase tracking-wide block mb-0.5">
              Step {currentStepIndex + 1} of {currentBlock.steps.length}
            </span>
            <h1 className="font-display font-bold text-xl text-primary-deep">
              {currentBlock.lessonTitle}
            </h1>
          </div>

          {/* Interactive Step Timer */}
          <div className="flex items-center gap-2 bg-cream px-3 py-1.5 rounded-full border border-line">
            <Clock className="w-4 h-4 text-primary" />
            <span className="font-mono font-bold text-sm text-ink">{formatTimer(secondsLeft)}</span>
            <button
              onClick={() => setTimerRunning(!timerRunning)}
              className="p-1 hover:text-primary"
              aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setSecondsLeft(currentStep.minutes * 60)}
              className="p-1 hover:text-primary text-ink-muted"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* 1. DO Instruction */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary" />
            {t('plan.do')}
          </span>
          <p className="text-base text-ink leading-relaxed font-medium bg-cream/50 p-4 rounded-xl border border-line">
            {currentStep.doText}
          </p>
        </div>

        {/* 2. SAY Scripted Line (22/32 Large font per Section 11.2) */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-text flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-accent" />
            {t('plan.say')} (Read aloud)
          </span>
          <div className="p-5 rounded-2xl bg-peach/40 border-2 border-accent/20">
            <p className="text-xl sm:text-[22px] sm:leading-[32px] font-display font-semibold text-primary-deep">
              "{currentStep.sayText}"
            </p>
          </div>
        </div>

        {/* Controls: Advance and Stuck */}
        <div className="flex items-center gap-3 pt-4">
          <button
            onClick={() => setStuckSheetOpen(true)}
            className="px-5 py-3.5 rounded-full border border-line bg-surface hover:bg-cream text-ink text-xs font-semibold flex items-center gap-1.5 min-h-[48px]"
          >
            <HelpCircle className="w-4 h-4 text-accent-text" />
            <span>{t('plan.stuck')}</span>
          </button>

          <button
            onClick={handleNextStep}
            className="flex-1 py-3.5 rounded-full bg-primary hover:bg-primary-hover text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 min-h-[48px]"
          >
            <span>
              {currentBlockIndex === blocks.length - 1 && currentStepIndex === currentBlock.steps.length - 1
                ? t('plan.finishTeach')
                : t('plan.nextStep')}
            </span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Safeguarding Reminder Strip per Section 8.6 */}
        <div className="pt-4 border-t border-line text-[11px] text-ink-muted text-center flex items-center justify-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-accent-text shrink-0" />
          <span>Keep session in an open, visible place. Praise effort. Never promise secrecy.</span>
        </div>
      </div>

      {/* Stuck Bottom Sheet / Modal */}
      {stuckSheetOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
          <div className="bg-surface rounded-t-card sm:rounded-card p-6 max-w-lg w-full border border-line shadow-raised space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-line">
              <h2 className="font-display font-bold text-lg text-primary-deep flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-accent-text" />
                <span>Teaching Tips & Assistance</span>
              </h2>
              <button
                onClick={() => setStuckSheetOpen(false)}
                className="text-xs text-ink-muted hover:text-ink font-semibold"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-bold text-primary block mb-0.5">Helpful Tip</span>
                <p className="text-ink leading-relaxed">{currentBlock.tips}</p>
              </div>

              <div>
                <span className="font-bold text-accent-text block mb-0.5">If Children are Struggling</span>
                <p className="text-ink leading-relaxed">{currentBlock.ifStruggling}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-line">
              <a
                href="sms:?body=Help%20needed%20with%20lesson%20in%20Demo%20Village%20A"
                className="w-full py-3 rounded-full border border-line bg-cream hover:bg-surface text-ink text-xs font-semibold flex items-center justify-center gap-2 min-h-[44px]"
              >
                <MessageSquare className="w-4 h-4 text-primary" />
                <span>Message Village Coordinator (SMS)</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
