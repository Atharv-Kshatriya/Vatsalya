import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

if (process.env.VITE_DEMO_MODE !== 'true') {
  console.error('Refusing to seed demo records unless VITE_DEMO_MODE=true.');
  process.exit(1);
}

const SUPABASE_URL = process.env.SUPABASE_URL || 'http://127.0.0.1:54321';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SERVICE_KEY) {
  console.log('NOTICE: SUPABASE_SERVICE_ROLE_KEY not supplied. Skipping live database insertion.');
  console.log('To run against a local Supabase: copy service key from `supabase status` into .env.');
  process.exit(0);
}

const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function assertSeedWrite(label: string, error: { code?: string } | null) {
  if (error) throw new Error(`Demo seed failed for ${label} (${error.code || 'database error'}).`);
}

async function ensureDemoUser(email: string, fullName: string, role: 'volunteer' | 'coordinator', safeguardingLead = false) {
  const password = process.env.DEMO_USER_PASSWORD;
  if (!password) throw new Error('DEMO_USER_PASSWORD is required for synthetic demo accounts.');

  const { data: listed, error: listError } = await admin.auth.admin.listUsers();
  if (listError) throw new Error('Unable to inspect demo users.');
  let user = listed.users.find((candidate) => candidate.email?.toLowerCase() === email.toLowerCase());

  if (!user) {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (error || !data.user) throw new Error('Unable to create a synthetic demo user.');
    user = data.user;
  }

  const now = new Date().toISOString();
  const { error: profileError } = await admin.from('profiles').upsert({
    id: user.id,
    full_name: fullName,
    role,
    status: 'active',
    safeguarding_lead: safeguardingLead,
    conduct_signed_at: now,
    orientation_done_at: now,
  });
  assertSeedWrite('profiles', profileError);
  return user.id;
}

async function seedDemoData() {
  console.log('Seeding synthetic DEMO DATA into VATSALYA...');

  const village1Id = 'c0000000-0000-0000-0000-000000000001';
  const village2Id = 'c0000000-0000-0000-0000-000000000002';
  const coordinatorId = await ensureDemoUser('coordinator@demo.example', 'Demo Coordinator', 'coordinator', true);
  const volunteerId = await ensureDemoUser('volunteer1@demo.example', 'Demo Volunteer', 'volunteer');

  // 1. Villages
  const { error: villagesError } = await admin.from('villages').upsert([
    {
      id: village1Id,
      name: 'Dhamangaon Kiln Site (DEMO DATA)',
      block: 'Rahata',
      district: 'Ahmednagar',
    },
    {
      id: village2Id,
      name: 'Kopargaon Sugar Camp (DEMO DATA)',
      block: 'Kopargaon',
      district: 'Ahmednagar',
    },
  ]);
  assertSeedWrite('villages', villagesError);

  const { error: assignmentsError } = await admin.from('volunteer_villages').upsert([
    { profile_id: coordinatorId, village_id: village1Id },
    { profile_id: coordinatorId, village_id: village2Id },
    { profile_id: volunteerId, village_id: village1Id },
  ]);
  assertSeedWrite('volunteer_villages', assignmentsError);

  // 2. Groups
  const groupId = 'a0000000-0000-0000-0000-000000000001';
  const { error: groupsError } = await admin.from('groups').upsert([
    {
      id: groupId,
      village_id: village1Id,
      name: 'Morning Batch (Level 0-1) (DEMO DATA)',
      volunteer_id: volunteerId,
      session_minutes: 60,
      teaching_days: [1, 2, 3, 4, 5],
      materials: 'cards',
      language: 'mr',
    },
  ]);
  assertSeedWrite('groups', groupsError);

  // 3. Consents
  const consent1Id = 'b0000000-0000-0000-0000-000000000001';
  const consent2Id = 'b0000000-0000-0000-0000-000000000002';

  const { error: consentsError } = await admin.from('consents').upsert([
    {
      id: consent1Id,
      village_id: village1Id,
      given_by: 'parent',
      given_by_name: 'Sunita (Caregiver)',
      method: 'spoken',
      language: 'mr',
      text_version: 'v1',
      created_by: coordinatorId,
    },
    {
      id: consent2Id,
      village_id: village1Id,
      given_by: 'guardian',
      given_by_name: 'Maruti (Community Guardian)',
      method: 'written',
      language: 'mr',
      text_version: 'v1',
      created_by: coordinatorId,
    },
  ]);
  assertSeedWrite('consents', consentsError);

  // 4. Households
  const h1 = 'd0000000-0000-0000-0000-000000000001';
  const h2 = 'd0000000-0000-0000-0000-000000000002';
  const { error: householdsError } = await admin.from('households').upsert([
    { id: h1, village_id: village1Id, consent_id: consent1Id, created_by: coordinatorId },
    { id: h2, village_id: village1Id, consent_id: consent2Id, created_by: coordinatorId },
  ]);
  assertSeedWrite('households', householdsError);

  // 5. Children (Minimum Data Only)
  const c1 = 'e0000000-0000-0000-0000-000000000001';
  const c2 = 'e0000000-0000-0000-0000-000000000002';
  const c3 = 'e0000000-0000-0000-0000-000000000003';
  const c4 = 'e0000000-0000-0000-0000-000000000004';

  const { error: childrenError } = await admin.from('children').upsert([
    {
      id: c1,
      household_id: h1,
      village_id: village1Id,
      consent_id: consent1Id,
      first_name: 'Asha (DEMO DATA)',
      birth_year: 2018,
      home_language: 'mr',
      group_id: groupId,
      status: 'active',
      case_code: 'D3A7B901C4',
      created_by: coordinatorId,
    },
    {
      id: c2,
      household_id: h1,
      village_id: village1Id,
      consent_id: consent1Id,
      first_name: 'Rohan (DEMO DATA)',
      birth_year: 2019,
      home_language: 'mr',
      group_id: groupId,
      status: 'active',
      case_code: 'E821F0A6B2',
      created_by: coordinatorId,
    },
    {
      id: c3,
      household_id: h2,
      village_id: village1Id,
      consent_id: consent2Id,
      first_name: 'Pooja (DEMO DATA)',
      birth_year: 2017,
      home_language: 'mr',
      group_id: groupId,
      status: 'active',
      case_code: 'AA4581C290',
      created_by: coordinatorId,
    },
    {
      id: c4,
      household_id: h2,
      village_id: village1Id,
      consent_id: consent2Id,
      first_name: 'Vikram (DEMO DATA)',
      birth_year: 2018,
      home_language: 'mr',
      group_id: groupId,
      status: 'active',
      case_code: '9F123C04EA',
      created_by: coordinatorId,
    },
  ]);
  assertSeedWrite('children', childrenError);

  // 6. Assessments
  const { error: assessmentsError } = await admin.from('assessments').upsert([
    { id: 'f0000000-0000-0000-0000-000000000001', child_id: c1, subject: 'reading', level: 1, kind: 'baseline', assessed_by: coordinatorId },
    { id: 'f0000000-0000-0000-0000-000000000002', child_id: c1, subject: 'maths', level: 1, kind: 'baseline', assessed_by: coordinatorId },
    { id: 'f0000000-0000-0000-0000-000000000003', child_id: c2, subject: 'reading', level: 0, kind: 'baseline', assessed_by: coordinatorId },
    { id: 'f0000000-0000-0000-0000-000000000004', child_id: c2, subject: 'maths', level: 0, kind: 'baseline', assessed_by: coordinatorId },
    { id: 'f0000000-0000-0000-0000-000000000005', child_id: c3, subject: 'reading', level: 1, kind: 'baseline', assessed_by: coordinatorId },
    { id: 'f0000000-0000-0000-0000-000000000006', child_id: c3, subject: 'maths', level: 2, kind: 'baseline', assessed_by: coordinatorId },
    { id: 'f0000000-0000-0000-0000-000000000007', child_id: c4, subject: 'reading', level: 1, kind: 'baseline', assessed_by: coordinatorId },
    { id: 'f0000000-0000-0000-0000-000000000008', child_id: c4, subject: 'maths', level: 1, kind: 'baseline', assessed_by: coordinatorId },
  ]);
  assertSeedWrite('assessments', assessmentsError);

  // 7. Session Plan for today
  const todayStr = new Date().toISOString().slice(0, 10);
  const planId = '90000000-0000-0000-0000-000000000001';
  const { error: plansError } = await admin.from('session_plans').upsert([
    {
      id: planId,
      group_id: groupId,
      plan_date: todayStr,
      status: 'ready',
      items: [
        {
          block: 'welcome',
          lesson_id: 'WELCOME-01',
          name_en: 'Circle Time & Song',
          name_mr: 'गोल वर्तुळ गाणी आणि स्वागत',
          duration_min: 5,
        },
        {
          block: 'warmup',
          lesson_id: 'WARMUP-01',
          name_en: 'Clap & Count Rhyme',
          name_mr: 'टाळी आणि मोजणी गाणे',
          duration_min: 5,
        },
        {
          block: 'skill_reading',
          lesson_id: 'R0-01-A',
          skill_id: 'R0-01',
          name_en: 'Letter sounds: k, m, r',
          name_mr: 'अक्षर आवाज: क, म, र',
          duration_min: 20,
        },
        {
          block: 'skill_maths',
          lesson_id: 'M0-01-A',
          skill_id: 'M0-01',
          name_en: 'Counting 1-5 with pebbles',
          name_mr: '१ ते ५ खडे मोजणे',
          duration_min: 20,
        },
        {
          block: 'practice',
          lesson_id: 'PRACTICE-01',
          name_en: 'Sand Tracing & Slate Writing',
          name_mr: 'वाळूत गिरवणे आणि पाटीवर लेखन',
          duration_min: 5,
        },
        {
          block: 'wrapup',
          lesson_id: 'WRAPUP-01',
          name_en: 'Summary & High Fives',
          name_mr: 'आज काय शिकलो आणि निरोप',
          duration_min: 5,
        },
      ],
      notes: { totalMinutes: 60, focusSkill: 'R0-01' },
    },
  ]);
  assertSeedWrite('session_plans', plansError);

  console.log('DEMO DATA successfully seeded!');
}

seedDemoData().catch(console.error);
