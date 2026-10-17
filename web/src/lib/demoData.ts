/**
 * DEMO DATA — Synthetic test environment.
 * All names, case codes, and IDs are fabricated.
 * This module is the single source of truth for all demo-mode data.
 */

export interface DemoChild {
  id: string;
  first_name: string;
  birth_year: number;
  home_language: string;
  village_id: string;
  village_name: string;
  group_id: string;
  group_name: string;
  consent_id: string;
  consent_method: 'spoken' | 'written' | 'thumbprint';
  consent_given_by: string;
  status: 'active' | 'moved' | 'withdrawn';
  case_code: string;
  reading_level: 0 | 1 | 2 | 3;
  maths_level: 0 | 1 | 2 | 3;
  attendance_rate: number; // 0-100
  last_session_date: string;
}

export interface DemoVolunteer {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  status: 'pending' | 'active' | 'disabled';
  role: 'volunteer';
  village_name: string;
  village_id: string;
  conduct_signed_at?: string;
  orientation_done_at?: string;
  created_at: string;
  sessions_held: number;
}

export interface DemoGroup {
  id: string;
  name: string;
  village_name: string;
  volunteer_name: string;
  session_minutes: 30 | 45 | 60;
  teaching_days: number[];
  language: string;
  children_count: number;
  last_session: string;
  attendance_avg: number;
}

export interface DemoUrgentConcern {
  id: string;
  category: string;
  description: string;
  village_name: string;
  raised_by_name: string;
  status: 'open' | 'acknowledged' | 'action_taken' | 'closed';
  created_at: string;
  due_at: string;
}

// ── Children ────────────────────────────────────────────────────────────────

export const DEMO_CHILDREN: DemoChild[] = [
  {
    id: 'child-0001',
    first_name: 'Aarav (Alias A1)',
    birth_year: 2018,
    home_language: 'mr',
    village_id: '11111111-1111-1111-1111-111111111111',
    village_name: 'Wangad Village',
    group_id: 'group-001',
    group_name: 'Morning Batch (Grade 1-2)',
    consent_id: 'consent-0001',
    consent_method: 'written',
    consent_given_by: 'Sunanda Mhatre (Mother)',
    status: 'active',
    case_code: 'A1F9C2',
    reading_level: 1,
    maths_level: 1,
    attendance_rate: 92,
    last_session_date: '2026-10-16',
  },
  {
    id: 'child-0002',
    first_name: 'Pooja (Alias A2)',
    birth_year: 2019,
    home_language: 'mr',
    village_id: '11111111-1111-1111-1111-111111111111',
    village_name: 'Wangad Village',
    group_id: 'group-001',
    group_name: 'Morning Batch (Grade 1-2)',
    consent_id: 'consent-0002',
    consent_method: 'spoken',
    consent_given_by: 'Ramesh Pawar (Father)',
    status: 'active',
    case_code: 'B3E7D1',
    reading_level: 0,
    maths_level: 0,
    attendance_rate: 74,
    last_session_date: '2026-10-14',
  },
  {
    id: 'child-0003',
    first_name: 'Sahil (Alias A3)',
    birth_year: 2017,
    home_language: 'mr',
    village_id: '11111111-1111-1111-1111-111111111111',
    village_name: 'Wangad Village',
    group_id: 'group-001',
    group_name: 'Morning Batch (Grade 1-2)',
    consent_id: 'consent-0003',
    consent_method: 'written',
    consent_given_by: 'Lata Shinde (Mother)',
    status: 'active',
    case_code: 'C5K2A8',
    reading_level: 1,
    maths_level: 2,
    attendance_rate: 88,
    last_session_date: '2026-10-16',
  },
  {
    id: 'child-0004',
    first_name: 'Meera (Alias A4)',
    birth_year: 2018,
    home_language: 'hi',
    village_id: '11111111-1111-1111-1111-111111111111',
    village_name: 'Wangad Village',
    group_id: 'group-002',
    group_name: 'Afternoon Batch (Grade 2-3)',
    consent_id: 'consent-0004',
    consent_method: 'thumbprint',
    consent_given_by: 'Govind Yadav (Father)',
    status: 'active',
    case_code: 'D9M4F6',
    reading_level: 2,
    maths_level: 1,
    attendance_rate: 96,
    last_session_date: '2026-10-16',
  },
  {
    id: 'child-0005',
    first_name: 'Kiran (Alias A5)',
    birth_year: 2019,
    home_language: 'mr',
    village_id: '11111111-1111-1111-1111-111111111111',
    village_name: 'Wangad Village',
    group_id: 'group-002',
    group_name: 'Afternoon Batch (Grade 2-3)',
    consent_id: 'consent-0005',
    consent_method: 'spoken',
    consent_given_by: 'Usha Kamble (Mother)',
    status: 'active',
    case_code: 'E2P7H3',
    reading_level: 0,
    maths_level: 0,
    attendance_rate: 60,
    last_session_date: '2026-10-12',
  },
  {
    id: 'child-0006',
    first_name: 'Tanvi (Alias A6)',
    birth_year: 2016,
    home_language: 'mr',
    village_id: '11111111-1111-1111-1111-111111111111',
    village_name: 'Wangad Village',
    group_id: 'group-002',
    group_name: 'Afternoon Batch (Grade 2-3)',
    consent_id: 'consent-0006',
    consent_method: 'written',
    consent_given_by: 'Pratibha Jadhav (Mother)',
    status: 'active',
    case_code: 'F8L1B9',
    reading_level: 3,
    maths_level: 3,
    attendance_rate: 100,
    last_session_date: '2026-10-16',
  },
];

// ── Volunteers ───────────────────────────────────────────────────────────────

export const DEMO_VOLUNTEERS: DemoVolunteer[] = [
  {
    id: 'u0000000-0000-0000-0000-000000000001',
    full_name: 'Savitri Gaikwad',
    email: 'savitri.gaikwad@demo.example',
    phone: '98XXXXXX01',
    status: 'active',
    role: 'volunteer',
    village_name: 'Wangad Village',
    village_id: '11111111-1111-1111-1111-111111111111',
    conduct_signed_at: '2026-09-01T09:00:00Z',
    orientation_done_at: '2026-09-05T11:00:00Z',
    created_at: '2026-08-15T00:00:00Z',
    sessions_held: 18,
  },
  {
    id: 'v0000000-0000-0000-0000-000000000002',
    full_name: 'Ramesh Kulkarni',
    email: 'ramesh.k@demo.example',
    status: 'active',
    role: 'volunteer',
    village_name: 'Wangad Village',
    village_id: '11111111-1111-1111-1111-111111111111',
    conduct_signed_at: '2026-09-10T09:00:00Z',
    orientation_done_at: '2026-09-12T11:00:00Z',
    created_at: '2026-09-08T00:00:00Z',
    sessions_held: 12,
  },
  {
    id: 'v0000000-0000-0000-0000-000000000003',
    full_name: 'Anjali Desai',
    email: 'anjali.d@demo.example',
    status: 'pending',
    role: 'volunteer',
    village_name: 'Wangad Village',
    village_id: '11111111-1111-1111-1111-111111111111',
    created_at: '2026-10-10T00:00:00Z',
    sessions_held: 0,
  },
  {
    id: 'v0000000-0000-0000-0000-000000000004',
    full_name: 'Suresh Patil',
    email: 'suresh.p@demo.example',
    status: 'pending',
    role: 'volunteer',
    village_name: 'Wangad Village',
    village_id: '11111111-1111-1111-1111-111111111111',
    created_at: '2026-10-14T00:00:00Z',
    sessions_held: 0,
  },
];

// ── Groups ───────────────────────────────────────────────────────────────────

export const DEMO_GROUPS: DemoGroup[] = [
  {
    id: 'group-001',
    name: 'Morning Batch (Grade 1-2)',
    village_name: 'Wangad Village',
    volunteer_name: 'Savitri Gaikwad',
    session_minutes: 60,
    teaching_days: [1, 2, 3, 4, 5],
    language: 'mr',
    children_count: 3,
    last_session: '2026-10-16',
    attendance_avg: 85,
  },
  {
    id: 'group-002',
    name: 'Afternoon Batch (Grade 2-3)',
    village_name: 'Wangad Village',
    volunteer_name: 'Ramesh Kulkarni',
    session_minutes: 45,
    teaching_days: [1, 2, 3, 4, 5],
    language: 'mr',
    children_count: 3,
    last_session: '2026-10-16',
    attendance_avg: 85,
  },
];

// ── Urgent Concerns ──────────────────────────────────────────────────────────

export const DEMO_URGENT_CONCERNS: DemoUrgentConcern[] = [
  {
    id: 'uc-001',
    category: 'abuse_disclosure',
    description: 'Child mentioned bruising from home. Full description withheld per protocol.',
    village_name: 'Wangad Village',
    raised_by_name: 'Savitri Gaikwad',
    status: 'acknowledged',
    created_at: '2026-10-15T14:30:00Z',
    due_at: '2026-10-15T15:30:00Z',
  },
];

// ── Reading / Maths Level Labels ─────────────────────────────────────────────

export const LEVEL_LABELS: Record<number, { reading: string; maths: string; color: string }> = {
  0: { reading: 'L0: Letters', maths: 'L0: 1–9', color: 'text-danger' },
  1: { reading: 'L1: Words', maths: 'L1: Tens', color: 'text-accent-text' },
  2: { reading: 'L2: Sentences', maths: 'L2: Addition', color: 'text-primary' },
  3: { reading: 'L3: Story', maths: 'L3: Multiply', color: 'text-success' },
};
