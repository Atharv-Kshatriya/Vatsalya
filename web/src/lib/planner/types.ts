export type Subject = 'reading' | 'maths';
export type ProgressStatus = 'not_yet' | 'practising' | 'got_it'; // UI labels: Needs help / Practising / Got it
export type MaterialsLevel = 'none' | 'slate' | 'cards';
export type BlockType = 'welcome' | 'warmup' | 'reading' | 'maths' | 'practice' | 'wrapup';

export interface Skill {
  id: string;
  subject: Subject;
  level: number;
  position: number;
  name_en?: string;
  name_mr?: string | null;
  name_hi?: string | null;
}

export interface LessonStep {
  minutes: number;
  do: { en: string; mr?: string };
  say: { en: string; mr?: string };
}

export interface LessonContent {
  title: { en: string; mr?: string };
  goal?: { en: string; mr?: string };
  materials?: Array<{ en: string; mr?: string }>;
  steps: LessonStep[];
  check?: { en: string; mr?: string };
  if_struggling?: { en: string; mr?: string };
  if_ahead?: { en: string; mr?: string };
  tips?: Array<{ en: string; mr?: string }>;
}

export interface Lesson {
  id: string;
  kind: 'welcome' | 'warmup' | 'skill' | 'practice' | 'wrapup';
  skill_id: string | null;
  variant: 'A' | 'B';
  duration_min: number;
  materials_level: MaterialsLevel;
  status: 'draft' | 'approved';
  content: LessonContent;
}

export interface ChildState {
  childId: string;
  presentLast: boolean | null; // null if no previous session
  level: Record<Subject, number>; // from latest baseline or recheck
  progress: Record<string, ProgressStatus>; // skillId -> latest status
}

export interface LastSession {
  taughtBySubject: Partial<Record<Subject, { skillId: string; variant: 'A' | 'B' }>>;
  helpRate: Record<string, number>; // skillId -> share of recorded children marked not_yet (0..1)
}

export interface PlanInput {
  planDate: string; // 'YYYY-MM-DD'
  dayOfWeek: number; // 1 Mon ... 7 Sun
  group: { sessionMinutes: 30 | 45 | 60; materials: MaterialsLevel };
  children: ChildState[]; // active children in the group
  skills: Skill[];
  lessons: Lesson[];
  lastSession?: LastSession;
  allowDraftLessons?: boolean; // true when VITE_DEMO_MODE
}

export interface PlanItem {
  block: BlockType;
  minutes: number;
  lessonId: string | null; // null = no lesson written for this skill yet
  skillId?: string;
  secondary?: { skillId: string; lessonId: string | null; childIds: string[] }; // sub-group self-work
  note?: string;
}

export interface PlanOutput {
  items: PlanItem[];
  notes: {
    mode: 'normal' | 'review';
    catchUpChildIds: string[]; // absent last time
    missingLessonSkillIds: string[];
    repeated: Subject[]; // subjects repeated because many needed help
  };
}
