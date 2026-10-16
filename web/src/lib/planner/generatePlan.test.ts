import { describe, it, expect } from 'vitest';
import { generatePlan, templateFor } from './generatePlan';
import type { ChildState, Lesson, PlanInput, Skill } from './types';

describe('VATSALYA Plan Generator (11 Required Unit Tests)', () => {
  const dummySkills: Skill[] = [
    { id: 'R0-01', subject: 'reading', level: 0, position: 1 },
    { id: 'R0-02', subject: 'reading', level: 0, position: 2 },
    { id: 'R1-01', subject: 'reading', level: 1, position: 1 },
    { id: 'M0-01', subject: 'maths', level: 0, position: 1 },
    { id: 'M0-02', subject: 'maths', level: 0, position: 2 },
    { id: 'M1-01', subject: 'maths', level: 1, position: 1 },
  ];

  const dummyLessons: Lesson[] = [
    {
      id: 'R0-01-A',
      kind: 'skill',
      skill_id: 'R0-01',
      variant: 'A',
      duration_min: 15,
      materials_level: 'none',
      status: 'approved',
      content: { title: { en: 'Sounds' }, steps: [{ minutes: 15, do: { en: '' }, say: { en: '' } }] },
    },
    {
      id: 'R0-01-B',
      kind: 'skill',
      skill_id: 'R0-01',
      variant: 'B',
      duration_min: 15,
      materials_level: 'none',
      status: 'approved',
      content: { title: { en: 'Sounds B' }, steps: [{ minutes: 15, do: { en: '' }, say: { en: '' } }] },
    },
    {
      id: 'R0-02-A',
      kind: 'skill',
      skill_id: 'R0-02',
      variant: 'A',
      duration_min: 15,
      materials_level: 'none',
      status: 'approved',
      content: { title: { en: 'Letters' }, steps: [{ minutes: 15, do: { en: '' }, say: { en: '' } }] },
    },
    {
      id: 'M0-01-A',
      kind: 'skill',
      skill_id: 'M0-01',
      variant: 'A',
      duration_min: 15,
      materials_level: 'none',
      status: 'approved',
      content: { title: { en: 'Count 5' }, steps: [{ minutes: 15, do: { en: '' }, say: { en: '' } }] },
    },
    {
      id: 'M0-02-A',
      kind: 'skill',
      skill_id: 'M0-02',
      variant: 'A',
      duration_min: 15,
      materials_level: 'cards',
      status: 'approved',
      content: { title: { en: 'Cards Count 9' }, steps: [{ minutes: 15, do: { en: '' }, say: { en: '' } }] },
    },
    {
      id: 'M0-02-A-NONE',
      kind: 'skill',
      skill_id: 'M0-02',
      variant: 'A',
      duration_min: 15,
      materials_level: 'none',
      status: 'approved',
      content: { title: { en: 'Stones Count 9' }, steps: [{ minutes: 15, do: { en: '' }, say: { en: '' } }] },
    },
    {
      id: 'WELCOME-1',
      kind: 'welcome',
      skill_id: null,
      variant: 'A',
      duration_min: 5,
      materials_level: 'none',
      status: 'approved',
      content: { title: { en: 'Song' }, steps: [{ minutes: 5, do: { en: '' }, say: { en: '' } }] },
    },
    {
      id: 'WARMUP-1',
      kind: 'warmup',
      skill_id: null,
      variant: 'A',
      duration_min: 10,
      materials_level: 'none',
      status: 'approved',
      content: { title: { en: 'Clap' }, steps: [{ minutes: 10, do: { en: '' }, say: { en: '' } }] },
    },
    {
      id: 'PRACTICE-1',
      kind: 'practice',
      skill_id: null,
      variant: 'A',
      duration_min: 10,
      materials_level: 'none',
      status: 'approved',
      content: { title: { en: 'Pairs' }, steps: [{ minutes: 10, do: { en: '' }, say: { en: '' } }] },
    },
    {
      id: 'WRAPUP-1',
      kind: 'wrapup',
      skill_id: null,
      variant: 'A',
      duration_min: 5,
      materials_level: 'none',
      status: 'approved',
      content: { title: { en: 'Exit' }, steps: [{ minutes: 5, do: { en: '' }, say: { en: '' } }] },
    },
  ];

  // Test 1: Templates (60, 45, 30 min)
  it('1. 60-min template returns 6 blocks totalling 60; 45 returns 6 totalling 45; 30 returns 3 blocks totalling 30 alternating by day', () => {
    const t60 = templateFor(60, 0);
    expect(t60.length).toBe(6);
    expect(t60.reduce((sum, [, m]) => sum + m, 0)).toBe(60);

    const t45 = templateFor(45, 0);
    expect(t45.length).toBe(6);
    expect(t45.reduce((sum, [, m]) => sum + m, 0)).toBe(45);

    const t30Even = templateFor(30, 0);
    expect(t30Even.length).toBe(3);
    expect(t30Even.reduce((sum, [, m]) => sum + m, 0)).toBe(30);
    expect(t30Even[1][0]).toBe('reading');

    const t30Odd = templateFor(30, 1);
    expect(t30Odd[1][0]).toBe('maths');
  });

  // Test 2: 70% or more mastered -> next skill chosen
  it('2. If 70% or more mastered the current skill, the next skill is chosen', () => {
    const kids: ChildState[] = [
      { childId: 'c1', presentLast: true, level: { reading: 0, maths: 0 }, progress: { 'R0-01': 'got_it' } },
      { childId: 'c2', presentLast: true, level: { reading: 0, maths: 0 }, progress: { 'R0-01': 'got_it' } },
      { childId: 'c3', presentLast: true, level: { reading: 0, maths: 0 }, progress: { 'R0-01': 'got_it' } },
      { childId: 'c4', presentLast: true, level: { reading: 0, maths: 0 }, progress: { 'R0-01': 'not_yet' } },
    ]; // 3/4 = 75% >= 70%

    const input: PlanInput = {
      planDate: '2026-10-19', // Monday
      dayOfWeek: 1,
      group: { sessionMinutes: 60, materials: 'none' },
      children: kids,
      skills: dummySkills,
      lessons: dummyLessons,
    };

    const plan = generatePlan(input);
    const readingItem = plan.items.find((i) => i.block === 'reading');
    expect(readingItem?.skillId).toBe('R0-02');
  });

  // Test 3: Fewer than 70% mastered -> same skill continues
  it('3. If fewer than 70% mastered, the same skill continues', () => {
    const kids: ChildState[] = [
      { childId: 'c1', presentLast: true, level: { reading: 0, maths: 0 }, progress: { 'R0-01': 'got_it' } },
      { childId: 'c2', presentLast: true, level: { reading: 0, maths: 0 }, progress: { 'R0-01': 'not_yet' } },
    ]; // 50% < 70%

    const input: PlanInput = {
      planDate: '2026-10-19',
      dayOfWeek: 1,
      group: { sessionMinutes: 60, materials: 'none' },
      children: kids,
      skills: dummySkills,
      lessons: dummyLessons,
    };

    const plan = generatePlan(input);
    const readingItem = plan.items.find((i) => i.block === 'reading');
    expect(readingItem?.skillId).toBe('R0-01');
  });

  // Test 4: Baseline above a skill's level counts as mastered
  it('4. Baseline above a skill level counts as mastered', () => {
    const kids: ChildState[] = [
      { childId: 'c1', presentLast: true, level: { reading: 1, maths: 0 }, progress: {} },
    ]; // Baseline Level 1 means mastered all L0 skills

    const input: PlanInput = {
      planDate: '2026-10-19',
      dayOfWeek: 1,
      group: { sessionMinutes: 60, materials: 'none' },
      children: kids,
      skills: dummySkills,
      lessons: dummyLessons,
    };

    const plan = generatePlan(input);
    const readingItem = plan.items.find((i) => i.block === 'reading');
    expect(readingItem?.skillId).toBe('R1-01');
  });

  // Test 5: >50% needed help last time -> repeated with other variant
  it('5. If more than 50% needed help last time, the same skill is repeated with variant B', () => {
    const kids: ChildState[] = [
      { childId: 'c1', presentLast: true, level: { reading: 0, maths: 0 }, progress: {} },
    ];

    const input: PlanInput = {
      planDate: '2026-10-20', // Tuesday
      dayOfWeek: 2,
      group: { sessionMinutes: 60, materials: 'none' },
      children: kids,
      skills: dummySkills,
      lessons: dummyLessons,
      lastSession: {
        taughtBySubject: { reading: { skillId: 'R0-01', variant: 'A' } },
        helpRate: { 'R0-01': 0.75 }, // 75% > 50%
      },
    };

    const plan = generatePlan(input);
    const readingItem = plan.items.find((i) => i.block === 'reading');
    expect(readingItem?.skillId).toBe('R0-01');
    expect(readingItem?.lessonId).toBe('R0-01-B');
    expect(plan.notes.repeated).toContain('reading');
  });

  // Test 6: Friday returns mode: 'review' and prefers skill with most practising
  it("6. Friday returns mode: 'review' and prefers the skill with the most practising", () => {
    const kids: ChildState[] = [
      {
        childId: 'c1',
        presentLast: true,
        level: { reading: 0, maths: 0 },
        progress: { 'R0-01': 'got_it', 'R0-02': 'practising' },
      },
      {
        childId: 'c2',
        presentLast: true,
        level: { reading: 0, maths: 0 },
        progress: { 'R0-01': 'got_it', 'R0-02': 'practising' },
      },
    ];

    const input: PlanInput = {
      planDate: '2026-10-23', // Friday
      dayOfWeek: 5,
      group: { sessionMinutes: 60, materials: 'none' },
      children: kids,
      skills: dummySkills,
      lessons: dummyLessons,
    };

    const plan = generatePlan(input);
    expect(plan.notes.mode).toBe('review');
    const readingItem = plan.items.find((i) => i.block === 'reading');
    expect(readingItem?.skillId).toBe('R0-02');
  });

  // Test 7: Materials filtering
  it('7. Materials filtering: a cards lesson is never chosen for a none group; fallback to none lesson', () => {
    const kids: ChildState[] = [
      {
        childId: 'c1',
        presentLast: true,
        level: { reading: 0, maths: 0 },
        progress: { 'M0-01': 'got_it' },
      },
    ];

    const input: PlanInput = {
      planDate: '2026-10-19',
      dayOfWeek: 1,
      group: { sessionMinutes: 60, materials: 'none' },
      children: kids,
      skills: dummySkills,
      lessons: dummyLessons,
    };

    const plan = generatePlan(input);
    const mathsItem = plan.items.find((i) => i.block === 'maths');
    expect(mathsItem?.skillId).toBe('M0-02');
    expect(mathsItem?.lessonId).toBe('M0-02-A-NONE'); // Fallback to none material lesson, not cards
  });

  // Test 8: Missing lesson yields lessonId: null and notes.missingLessonSkillIds
  it('8. Missing lesson yields lessonId: null and the skill appears in missingLessonSkillIds', () => {
    const kids: ChildState[] = [
      {
        childId: 'c1',
        presentLast: true,
        level: { reading: 1, maths: 1 },
        progress: {},
      },
    ];

    const input: PlanInput = {
      planDate: '2026-10-19',
      dayOfWeek: 1,
      group: { sessionMinutes: 60, materials: 'none' },
      children: kids,
      skills: dummySkills,
      lessons: dummyLessons, // Note: no lessons created for R1-01 or M1-01
    };

    const plan = generatePlan(input);
    const readingItem = plan.items.find((i) => i.block === 'reading');
    expect(readingItem?.lessonId).toBeNull();
    expect(plan.notes.missingLessonSkillIds).toContain('R1-01');
  });

  // Test 9: Children differing by 2 or more levels with 4 or more kids produce secondary sub-group
  it('9. Children differing by 2 or more levels with 4 or more kids produce a secondary sub-group', () => {
    const kids: ChildState[] = [
      { childId: 'c1', presentLast: true, level: { reading: 0, maths: 0 }, progress: {} },
      { childId: 'c2', presentLast: true, level: { reading: 0, maths: 0 }, progress: {} },
      { childId: 'c3', presentLast: true, level: { reading: 2, maths: 0 }, progress: {} },
      { childId: 'c4', presentLast: true, level: { reading: 2, maths: 0 }, progress: {} },
    ]; // Spread in reading level is 2 - 0 = 2 >= 2 and kids.length = 4 >= 4

    const input: PlanInput = {
      planDate: '2026-10-19',
      dayOfWeek: 1,
      group: { sessionMinutes: 60, materials: 'none' },
      children: kids,
      skills: dummySkills,
      lessons: dummyLessons,
    };

    const plan = generatePlan(input);
    const readingItem = plan.items.find((i) => i.block === 'reading');
    expect(readingItem?.secondary).toBeDefined();
    expect(readingItem?.secondary?.childIds).toEqual(['c3', 'c4']);
  });

  // Test 10: Absent children appear in catchUpChildIds
  it('10. Absent children appear in catchUpChildIds', () => {
    const kids: ChildState[] = [
      { childId: 'c1', presentLast: false, level: { reading: 0, maths: 0 }, progress: {} },
      { childId: 'c2', presentLast: true, level: { reading: 0, maths: 0 }, progress: {} },
    ];

    const input: PlanInput = {
      planDate: '2026-10-19',
      dayOfWeek: 1,
      group: { sessionMinutes: 60, materials: 'none' },
      children: kids,
      skills: dummySkills,
      lessons: dummyLessons,
    };

    const plan = generatePlan(input);
    expect(plan.notes.catchUpChildIds).toEqual(['c1']);
  });

  // Test 11: Deterministic output for same input
  it('11. Same input twice returns identical output (deterministic)', () => {
    const kids: ChildState[] = [
      { childId: 'c1', presentLast: true, level: { reading: 0, maths: 0 }, progress: {} },
    ];

    const input: PlanInput = {
      planDate: '2026-10-19',
      dayOfWeek: 1,
      group: { sessionMinutes: 60, materials: 'none' },
      children: kids,
      skills: dummySkills,
      lessons: dummyLessons,
    };

    const plan1 = generatePlan(input);
    const plan2 = generatePlan(input);
    expect(plan1).toEqual(plan2);
  });
});
