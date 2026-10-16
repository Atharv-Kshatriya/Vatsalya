import type { BlockType, ChildState, Lesson, MaterialsLevel, PlanInput, PlanItem, PlanOutput, Skill, Subject } from './types';

const RANK: Record<MaterialsLevel, number> = { none: 0, slate: 1, cards: 2 };
const GOT_IT_TARGET = 0.7; // advance when at least 70% have mastered the skill
const HELP_REPEAT_THRESHOLD = 0.5; // repeat with variant B when more than 50% needed help

export function dayIndex(planDate: string): number {
  const [y, m, d] = planDate.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function templateFor(minutes: 30 | 45 | 60, idx: number): Array<[BlockType, number]> {
  if (minutes === 60) return [['welcome', 5], ['warmup', 10], ['reading', 15], ['maths', 15], ['practice', 10], ['wrapup', 5]];
  if (minutes === 45) return [['welcome', 5], ['warmup', 5], ['reading', 12], ['maths', 12], ['practice', 8], ['wrapup', 3]];
  const subject: BlockType = idx % 2 === 0 ? 'reading' : 'maths';
  return [['welcome', 3], [subject, 24], ['wrapup', 3]];
}

export function effectiveStatus(c: ChildState, s: Skill) {
  if (c.level[s.subject] > s.level) return 'got_it' as const; // baseline says already mastered
  return c.progress[s.id] ?? ('not_yet' as const);
}

const byOrder = (a: Skill, b: Skill) => a.level - b.level || a.position - b.position;

export function pickSkill(subject: Subject, kids: ChildState[], skills: Skill[]): Skill {
  const ordered = skills.filter((s) => s.subject === subject).sort(byOrder);
  if (kids.length === 0) return ordered[0];
  for (const s of ordered) {
    const got = kids.filter((c) => effectiveStatus(c, s) === 'got_it').length;
    if (got / kids.length < GOT_IT_TARGET) return s;
  }
  return ordered[ordered.length - 1]; // ceiling of the starter ladder
}

export function pickReviewSkill(subject: Subject, kids: ChildState[], skills: Skill[]): Skill {
  const ordered = skills.filter((s) => s.subject === subject).sort(byOrder);
  let best: { s: Skill; n: number } | null = null;
  for (const s of ordered) {
    const n = kids.filter((c) => effectiveStatus(c, s) === 'practising').length;
    if (n > 0 && (!best || n > best.n)) best = { s, n };
  }
  return best ? best.s : pickSkill(subject, kids, skills);
}

export function pickLesson(
  lessons: Lesson[],
  skillId: string,
  variant: 'A' | 'B',
  materials: MaterialsLevel,
  allowDraft: boolean
): Lesson | null {
  const pool = lessons.filter(
    (l) =>
      l.kind === 'skill' &&
      l.skill_id === skillId &&
      RANK[l.materials_level] <= RANK[materials] &&
      (l.status === 'approved' || allowDraft)
  );
  if (pool.length === 0) return null;
  const score = (l: Lesson) => (l.variant === variant ? 10 : 0) + RANK[l.materials_level]; // prefer variant, then richer materials
  return [...pool].sort((a, b) => score(b) - score(a))[0];
}

export function pickFiller(
  kind: Lesson['kind'],
  lessons: Lesson[],
  idx: number,
  allowDraft: boolean
): Lesson | null {
  const pool = lessons
    .filter((l) => l.kind === kind && (l.status === 'approved' || allowDraft))
    .sort((a, b) => a.id.localeCompare(b.id));
  return pool.length ? pool[idx % pool.length] : null;
}

// Split into at most two sub-groups when levels in a subject differ by 2 or more.
export function splitKids(subject: Subject, kids: ChildState[]): [ChildState[], ChildState[] | null] {
  if (kids.length < 4) return [kids, null];
  const sorted = [...kids].sort((a, b) => a.level[subject] - b.level[subject]);
  const spread = sorted[sorted.length - 1].level[subject] - sorted[0].level[subject];
  if (spread < 2) return [kids, null];
  const mid = Math.ceil(sorted.length / 2);
  return [sorted.slice(0, mid), sorted.slice(mid)];
}

export function generatePlan(input: PlanInput): PlanOutput {
  const { group, children, skills, lessons, lastSession, dayOfWeek } = input;
  const allowDraft = !!input.allowDraftLessons;
  const idx = dayIndex(input.planDate);
  const review = dayOfWeek === 5;
  const notes: PlanOutput['notes'] = {
    mode: review ? 'review' : 'normal',
    catchUpChildIds: [],
    missingLessonSkillIds: [],
    repeated: [],
  };
  notes.catchUpChildIds = children.filter((c) => c.presentLast === false).map((c) => c.childId);

  const items: PlanItem[] = [];
  for (const [block, minutes] of templateFor(group.sessionMinutes, idx)) {
    if (block === 'reading' || block === 'maths') {
      const subject: Subject = block;
      const [main, other] = splitKids(subject, children);
      let skill = review ? pickReviewSkill(subject, main, skills) : pickSkill(subject, main, skills);
      let variant: 'A' | 'B' = 'A';

      const last = lastSession?.taughtBySubject[subject];
      if (!review && last && (lastSession!.helpRate[last.skillId] ?? 0) > HELP_REPEAT_THRESHOLD) {
        skill = skills.find((s) => s.id === last.skillId) ?? skill;
        variant = last.variant === 'A' ? 'B' : 'A';
        notes.repeated.push(subject);
      }
      const lesson = pickLesson(lessons, skill.id, variant, group.materials, allowDraft);
      if (!lesson) notes.missingLessonSkillIds.push(skill.id);

      const item: PlanItem = { block, minutes, lessonId: lesson?.id ?? null, skillId: skill.id };
      if (other) {
        const s2 = pickSkill(subject, other, skills);
        const l2 = pickLesson(lessons, s2.id, 'A', group.materials, allowDraft);
        if (!l2) notes.missingLessonSkillIds.push(s2.id);
        item.secondary = { skillId: s2.id, lessonId: l2?.id ?? null, childIds: other.map((c) => c.childId) };
        item.note = 'Two sub-groups: teach the first group, give the second group the self-work task, then swap halfway.';
      }
      items.push(item);
    } else {
      const lesson = pickFiller(block === 'practice' ? 'practice' : (block as Lesson['kind']), lessons, idx, allowDraft);
      const item: PlanItem = { block, minutes, lessonId: lesson?.id ?? null };
      if (block === 'practice' && notes.catchUpChildIds.length) {
        item.note = 'Pair each child who missed last time with a buddy for a 5-minute catch-up.';
      }
      items.push(item);
    }
  }
  return { items, notes };
}
