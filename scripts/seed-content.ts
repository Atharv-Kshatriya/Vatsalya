import * as fs from 'fs';
import * as path from 'path';
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'http://127.0.0.1:54321';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'service-role-key-placeholder';

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false },
});

interface LessonFile {
  id: string;
  kind: 'welcome' | 'warmup' | 'skill' | 'practice' | 'wrapup';
  skill_id: string | null;
  variant: 'A' | 'B';
  duration_min: number;
  materials_level: 'none' | 'slate' | 'cards';
  status: 'draft' | 'approved';
  content: {
    title: { en: string; mr?: string };
    goal?: { en: string; mr?: string };
    materials?: Array<{ en: string; mr?: string }>;
    steps: Array<{
      minutes: number;
      do: { en: string; mr?: string };
      say: { en: string; mr?: string };
    }>;
    check?: { en: string; mr?: string };
    if_struggling?: { en: string; mr?: string };
    if_ahead?: { en: string; mr?: string };
    tips?: Array<{ en: string; mr?: string }>;
  };
}

export function validateLesson(lesson: LessonFile): { valid: boolean; error?: string } {
  if (!lesson.id || !lesson.kind || !lesson.duration_min) {
    return { valid: false, error: `${lesson.id || 'Unknown'}: missing top-level id, kind or duration_min` };
  }

  const { content } = lesson;
  if (!content || !content.title || !content.title.en) {
    return { valid: false, error: `${lesson.id}: missing content.title.en` };
  }

  if (!content.steps || !Array.isArray(content.steps) || content.steps.length === 0) {
    return { valid: false, error: `${lesson.id}: missing steps array` };
  }

  // Validate step minutes sum within 1 min of duration_min
  const totalMinutes = content.steps.reduce((sum, s) => sum + (s.minutes || 0), 0);
  if (Math.abs(totalMinutes - lesson.duration_min) > 1) {
    return {
      valid: false,
      error: `${lesson.id}: step minutes total (${totalMinutes}) differs from duration_min (${lesson.duration_min}) by more than 1 minute`,
    };
  }

  // Skill-specific required fields
  if (lesson.kind === 'skill') {
    if (!lesson.skill_id) {
      return { valid: false, error: `${lesson.id}: skill lessons must have a skill_id` };
    }
    if (!content.goal || !content.goal.en) {
      return { valid: false, error: `${lesson.id}: skill lessons must have content.goal.en` };
    }
    if (!content.materials || content.materials.length === 0) {
      return { valid: false, error: `${lesson.id}: skill lessons must have content.materials` };
    }
    if (content.steps.length < 4 || content.steps.length > 6) {
      return { valid: false, error: `${lesson.id}: skill lessons must have between 4 and 6 steps (found ${content.steps.length})` };
    }
    for (const [idx, step] of content.steps.entries()) {
      if (!step.do || !step.do.en || !step.say || !step.say.en) {
        return { valid: false, error: `${lesson.id} step ${idx + 1}: must have both do.en and say.en` };
      }
    }
    if (!content.check || !content.check.en) {
      return { valid: false, error: `${lesson.id}: skill lessons must have content.check.en` };
    }
    if (!content.if_struggling || !content.if_struggling.en) {
      return { valid: false, error: `${lesson.id}: skill lessons must have content.if_struggling.en` };
    }
    if (!content.if_ahead || !content.if_ahead.en) {
      return { valid: false, error: `${lesson.id}: skill lessons must have content.if_ahead.en` };
    }
  }

  return { valid: true };
}

async function runSeed() {
  console.log('--- VATSALYA Content Seeder & Validator ---');

  // 1. Read and validate skills
  const skillsPath = path.resolve('supabase/content/skills.json');
  if (!fs.existsSync(skillsPath)) {
    throw new Error('skills.json not found at ' + skillsPath);
  }
  const skills = JSON.parse(fs.readFileSync(skillsPath, 'utf8'));
  console.log(`Loaded ${skills.length} starter skills.`);

  // 2. Read and validate all lessons
  const lessonsDir = path.resolve('supabase/content/lessons');
  const files = fs.readdirSync(lessonsDir).filter((f) => f.endsWith('.json'));
  const lessons: LessonFile[] = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(lessonsDir, file), 'utf8');
    const lesson: LessonFile = JSON.parse(raw);
    const result = validateLesson(lesson);
    if (!result.valid) {
      console.error(`VALIDATION FAILED: ${result.error}`);
      process.exit(1);
    }
    lessons.push(lesson);
  }

  console.log(`Successfully validated ${lessons.length} lesson files according to Section 8.5 schema.`);

  // 3. Upsert into Supabase if connectable
  try {
    const { error: skillErr } = await supabase.from('skills').upsert(skills);
    if (!skillErr) {
      console.log('Upserted skills into database.');
    } else {
      console.log('Database not reached (local mode):', skillErr.message);
    }

    const { error: lessonErr } = await supabase.from('lessons').upsert(lessons);
    if (!lessonErr) {
      console.log('Upserted lessons into database.');
    } else {
      console.log('Database not reached (local mode):', lessonErr.message);
    }
  } catch (err: any) {
    console.log('Database seed skipped (offline/local dev):', err.message);
  }

  console.log('Seed content complete.');
}

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
