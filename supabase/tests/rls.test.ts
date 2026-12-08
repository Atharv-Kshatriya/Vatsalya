/**
 * Row level security and trigger tests for the Vatsalya database.
 *
 * They run against a local Supabase stack (`supabase start`). The service-role client
 * creates villages, users and child records; every assertion then signs in as a real
 * user with the anon key, so Postgres policies, grants and triggers decide the outcome.
 *
 * Environment (CI exports these from `supabase status -o env`):
 *   SUPABASE_URL               defaults to http://127.0.0.1:54321
 *   SUPABASE_ANON_KEY          the local anon key
 *   SUPABASE_SERVICE_ROLE_KEY  the local service-role key
 *
 * If the keys are missing or the database cannot be reached, every test fails.
 * Each run makes its own villages and users, so the suite can be re-run against the
 * same local database without a reset.
 */
import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createClient, type PostgrestError, type SupabaseClient } from '@supabase/supabase-js';

vi.setConfig({ testTimeout: 30_000, hookTimeout: 120_000 });

const SUPABASE_URL = process.env.SUPABASE_URL || 'http://127.0.0.1:54321';
const ANON_KEY = process.env.SUPABASE_ANON_KEY;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const RUN = randomUUID().slice(0, 8);
const PASSWORD = `rls-${randomUUID()}`;
const NOW = new Date().toISOString();
const VETTED = { conduct_signed_at: NOW, orientation_done_at: NOW };

type Row = Record<string, unknown>;
type WriteResult = { error: PostgrestError | null };
type ReadResult = { data: unknown; error: PostgrestError | null };

interface TestUser {
  label: string;
  id: string;
  client: SupabaseClient;
}

let service: SupabaseClient;

function newClient(key: string, storageKey: string): SupabaseClient {
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey },
  });
}

/** Run a setup query with the service role and throw if it fails. */
async function setup<T = Row[]>(query: PromiseLike<ReadResult>, what: string): Promise<T> {
  const { data, error } = await query;
  if (error) throw new Error(`Test setup failed (${what}): ${error.code} ${error.message}`);
  return data as T;
}

/** Rows a query returns. Fails the test if the query errors, so a broken query can't pass as "no rows". */
async function rows(query: PromiseLike<ReadResult>): Promise<Row[]> {
  const { data, error } = await query;
  expect(error, error ? `${error.code}: ${error.message}` : undefined).toBeNull();
  expect(Array.isArray(data)).toBe(true);
  return data as Row[];
}

async function ids(query: PromiseLike<ReadResult>): Promise<string[]> {
  return (await rows(query)).map((row) => String(row.id)).sort();
}

async function errorOf(query: PromiseLike<WriteResult>): Promise<PostgrestError | null> {
  return (await query).error;
}

function expectOk(error: PostgrestError | null) {
  expect(error, error ? `${error.code}: ${error.message}` : undefined).toBeNull();
}

/** The write was rejected by a row level security policy. */
function expectRlsDenied(error: PostgrestError | null) {
  expect(error, 'expected row level security to reject this write').not.toBeNull();
  expect(error!.code).toBe('42501');
  expect(error!.message).toMatch(/row-level security/i);
}

/** The write was rejected because the role has no table privilege for it. */
function expectPrivilegeDenied(error: PostgrestError | null) {
  expect(error, 'expected a missing table privilege to reject this write').not.toBeNull();
  expect(error!.code).toBe('42501');
  expect(error!.message).toMatch(/permission denied/i);
}

/** The write was rejected by a trigger or function raising an exception. */
function expectRaised(error: PostgrestError | null, message: RegExp) {
  expect(error, `expected the database to raise ${message}`).not.toBeNull();
  expect(error!.code).toBe('P0001');
  expect(error!.message).toMatch(message);
}

async function serviceRow(table: string, id: string, column = 'id'): Promise<Row | undefined> {
  const found = await setup<Row[]>(service.from(table).select('*').eq(column, id), `read ${table}`);
  return found[0];
}

async function serviceCount(table: string, column: string, value: string): Promise<number> {
  const found = await setup<Row[]>(service.from(table).select('*').eq(column, value), `count ${table}`);
  return found.length;
}

async function createUser(
  label: string,
  profile: Row,
  villages: string[],
): Promise<TestUser> {
  const email = `rls-${RUN}-${label}@example.com`;
  const { data, error } = await service.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: `RLS ${label}` },
  });
  if (error || !data.user) throw new Error(`Test setup failed (create user ${label}): ${error?.message}`);
  const id = data.user.id;

  if (Object.keys(profile).length > 0) {
    const updated = await setup<Row[]>(
      service.from('profiles').update(profile).eq('id', id).select('id'),
      `profile ${label}`,
    );
    if (updated.length !== 1) throw new Error(`Test setup failed: no profile row was created for ${label}`);
  }
  if (villages.length > 0) {
    await setup(
      service.from('volunteer_villages').insert(villages.map((village_id) => ({ profile_id: id, village_id }))),
      `assign ${label}`,
    );
  }

  const client = newClient(ANON_KEY!, `rls-${RUN}-${label}`);
  const { error: signInError } = await client.auth.signInWithPassword({ email, password: PASSWORD });
  if (signInError) throw new Error(`Test setup failed (sign in ${label}): ${signInError.message}`);
  return { label, id, client };
}

// Villages
const villageA = randomUUID();
const villageB = randomUUID();

// Users, created in beforeAll
let coordLead: TestUser; // coordinator in A, safeguarding lead
let coordPlain: TestUser; // coordinator in A, not a safeguarding lead
let volA: TestUser; // volunteer in A
let volA2: TestUser; // second volunteer in A
let volB: TestUser; // volunteer in B
let admin: TestUser; // admin, assigned to A so only the role check can keep them out
let pending: TestUser; // pending volunteer, assigned to A
let disabled: TestUser; // vetted volunteer whose account was disabled, assigned to A
let applicant: TestUser; // pending volunteer a coordinator tries to activate
let selfStarter: TestUser; // pending volunteer who tries to vet and activate themself
let spare: TestUser; // active volunteer an admin promotes
let climber: TestUser; // active volunteer in A who tries to promote themself
let climberCoord: TestUser; // coordinator in A who tries to promote themself

// Records in village A, created with the service role
const consentA = randomUUID();
const consentToWithdraw = randomUUID();
const consentAlreadyWithdrawn = randomUUID();
const consentB = randomUUID();
const householdA = randomUUID();
const householdW = randomUUID();
const householdB = randomUUID();
const groupA = randomUUID();
const childA = randomUUID();
const childW = randomUUID();
const sessionA = randomUUID();
const assessmentA = randomUUID();
const migrationA = randomUUID();
const lessonId = `RLS-${RUN}`;

function consent(id: string, village_id: string, created_by: string, extra: Row = {}): Row {
  return {
    id,
    village_id,
    given_by: 'parent',
    method: 'spoken',
    language: 'mr',
    text_version: 'v1',
    created_by,
    ...extra,
  };
}

function newChild(overrides: Row): Row {
  return {
    id: randomUUID(),
    household_id: householdA,
    village_id: villageA,
    consent_id: consentA,
    first_name: 'Test child',
    birth_year: 2017,
    ...overrides,
  };
}

beforeAll(async () => {
  if (!ANON_KEY || !SERVICE_ROLE_KEY) {
    throw new Error(
      'SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY must be set. Start the local stack with ' +
        '`supabase start` and export the keys from `supabase status -o env`.',
    );
  }
  service = newClient(SERVICE_ROLE_KEY, `rls-${RUN}-service`);

  const { error: reachError } = await service.from('villages').select('id').limit(1);
  if (reachError) {
    throw new Error(`Cannot reach the local Supabase database at ${SUPABASE_URL}: ${reachError.message}`);
  }
  const { error: adminError } = await service.auth.admin.listUsers({ page: 1, perPage: 1 });
  if (adminError) {
    throw new Error(`SUPABASE_SERVICE_ROLE_KEY was not accepted by ${SUPABASE_URL}: ${adminError.message}`);
  }

  await setup(
    service.from('villages').insert([
      { id: villageA, name: `RLS ${RUN} village A` },
      { id: villageB, name: `RLS ${RUN} village B` },
    ]),
    'villages',
  );

  [coordLead, coordPlain, volA, volA2, volB, admin, pending, disabled, applicant, selfStarter, spare, climber, climberCoord] =
    await Promise.all([
      createUser('coord-lead', { role: 'coordinator', status: 'active', safeguarding_lead: true, ...VETTED }, [villageA]),
      createUser('coord', { role: 'coordinator', status: 'active', ...VETTED }, [villageA]),
      createUser('vol-a', { status: 'active', ...VETTED }, [villageA]),
      createUser('vol-a2', { status: 'active', ...VETTED }, [villageA]),
      createUser('vol-b', { status: 'active', ...VETTED }, [villageB]),
      createUser('admin', { role: 'admin', status: 'active', ...VETTED }, [villageA]),
      createUser('pending', {}, [villageA]),
      createUser('disabled', { status: 'disabled', ...VETTED }, [villageA]),
      createUser('applicant', {}, [villageA]),
      createUser('self-starter', {}, [villageA]),
      createUser('spare', { status: 'active', ...VETTED }, []),
      createUser('climber', { status: 'active', ...VETTED }, [villageA]),
      createUser('climber-coord', { role: 'coordinator', status: 'active', ...VETTED }, [villageA]),
    ]);

  await setup(
    service.from('consents').insert([
      consent(consentA, villageA, volA.id),
      consent(consentToWithdraw, villageA, volA.id),
      consent(consentAlreadyWithdrawn, villageA, volA.id, { withdrawn_at: NOW }),
      consent(consentB, villageB, volB.id),
    ]),
    'consents',
  );
  await setup(
    service.from('households').insert([
      { id: householdA, village_id: villageA, consent_id: consentA, created_by: volA.id },
      { id: householdW, village_id: villageA, consent_id: consentToWithdraw, created_by: volA.id },
      { id: householdB, village_id: villageB, consent_id: consentB, created_by: volB.id },
    ]),
    'households',
  );
  await setup(
    service.from('groups').insert({ id: groupA, village_id: villageA, name: `RLS ${RUN} group`, volunteer_id: volA.id }),
    'groups',
  );
  await setup(
    service.from('children').insert([
      {
        id: childA,
        household_id: householdA,
        village_id: villageA,
        consent_id: consentA,
        first_name: 'Meera',
        birth_year: 2016,
        home_language: 'mr',
        group_id: groupA,
        created_by: volA.id,
      },
      {
        id: childW,
        household_id: householdW,
        village_id: villageA,
        consent_id: consentToWithdraw,
        first_name: 'Ravi',
        birth_year: 2017,
        home_language: 'hi',
        group_id: groupA,
        created_by: volA.id,
      },
    ]),
    'children',
  );
  await setup(
    service.from('assessments').insert({ id: assessmentA, child_id: childA, subject: 'reading', level: 1, assessed_by: volA.id }),
    'assessments',
  );
  await setup(
    service.from('sessions').insert({ id: sessionA, group_id: groupA, volunteer_id: volA.id, started_at: NOW }),
    'sessions',
  );
  await setup(service.from('attendance').insert({ session_id: sessionA, child_id: childA, present: true }), 'attendance');
  await setup(
    service.from('migration_events').insert({
      id: migrationA,
      village_id: villageA,
      household_id: householdA,
      child_id: childA,
      origin: 'Beed',
      destination: 'Pune',
      period_text: 'Nov to May',
      recorded_by: volA.id,
    }),
    'migration_events',
  );
  await setup(
    service.from('lessons').insert({ id: lessonId, kind: 'welcome', duration_min: 5, status: 'approved', content: {} }),
    'lessons',
  );
});

describe('area scoping between volunteers', () => {
  it('a volunteer sees the children, families and groups of their own village', async () => {
    expect(await ids(volA.client.from('children').select('id').eq('id', childA))).toEqual([childA]);
    expect(await ids(volA.client.from('consents').select('id').eq('id', consentA))).toEqual([consentA]);
    expect(await ids(volA.client.from('households').select('id').eq('id', householdA))).toEqual([householdA]);
    expect(await ids(volA.client.from('groups').select('id').eq('id', groupA))).toEqual([groupA]);
    expect(await ids(volA.client.from('assessments').select('id').eq('id', assessmentA))).toEqual([assessmentA]);
    expect(await rows(volA.client.from('attendance').select('child_id').eq('session_id', sessionA))).toHaveLength(1);
    expect(await ids(volA.client.from('migration_events').select('id').eq('id', migrationA))).toEqual([migrationA]);
  });

  it("a volunteer from another village gets zero rows for the same records", async () => {
    const c = volB.client;
    expect(await rows(c.from('children').select('id').eq('id', childA))).toEqual([]);
    expect(await rows(c.from('children').select('id').eq('village_id', villageA))).toEqual([]);
    expect(await rows(c.from('consents').select('id').eq('village_id', villageA))).toEqual([]);
    expect(await rows(c.from('households').select('id').eq('village_id', villageA))).toEqual([]);
    expect(await rows(c.from('groups').select('id').eq('village_id', villageA))).toEqual([]);
    expect(await rows(c.from('assessments').select('id').eq('child_id', childA))).toEqual([]);
    expect(await rows(c.from('attendance').select('child_id').eq('child_id', childA))).toEqual([]);
    expect(await rows(c.from('sessions').select('id').eq('group_id', groupA))).toEqual([]);
    expect(await rows(c.from('migration_events').select('id').eq('village_id', villageA))).toEqual([]);
    // ...while still seeing their own village.
    expect(await ids(c.from('consents').select('id').eq('id', consentB))).toEqual([consentB]);
  });

  it('a volunteer cannot add a child to a village they are not assigned to', async () => {
    // The consent is valid for village A, so only the village check can reject this.
    const child = newChild({ first_name: 'Cross-village' });
    expectRlsDenied(await errorOf(volB.client.from('children').insert(child)));
    expect(await serviceCount('children', 'id', child.id as string)).toBe(0);
  });

  it('pending and disabled accounts see nothing, even with a village assignment', async () => {
    // Positive control: an active volunteer sees the same lesson and village.
    expect(await ids(volA.client.from('lessons').select('id').eq('id', lessonId))).toEqual([lessonId]);
    expect(await ids(volA.client.from('villages').select('id').eq('id', villageA))).toEqual([villageA]);

    for (const user of [pending, disabled]) {
      const c = user.client;
      expect(await rows(c.from('children').select('id').eq('village_id', villageA)), user.label).toEqual([]);
      expect(await rows(c.from('groups').select('id').eq('village_id', villageA)), user.label).toEqual([]);
      expect(await rows(c.from('consents').select('id').eq('village_id', villageA)), user.label).toEqual([]);
      expect(await rows(c.from('lessons').select('id').eq('id', lessonId)), user.label).toEqual([]);
      expect(await rows(c.from('villages').select('id').in('id', [villageA, villageB])), user.label).toEqual([]);
    }
  });

  it('anonymous requests see nothing', async () => {
    const anon = newClient(ANON_KEY!, `rls-${RUN}-anon`);
    for (const table of ['children', 'consents', 'households', 'groups', 'villages', 'profiles', 'urgent_concerns', 'audit_log']) {
      const { data, error } = await anon.from(table).select('*').limit(5);
      if (error) {
        expect(error.code, `${table}: ${error.message}`).toBe('42501');
      } else {
        expect(data, table).toEqual([]);
      }
    }
  });
});

describe('consent is required before a child is saved', () => {
  it('accepts a child with a valid consent from the same village', async () => {
    const child = newChild({ first_name: 'With consent' });
    expectOk(await errorOf(volA.client.from('children').insert(child)));
    expect(await serviceCount('children', 'id', child.id as string)).toBe(1);
  });

  it('rejects a child whose consent was withdrawn', async () => {
    const child = newChild({ consent_id: consentAlreadyWithdrawn });
    expectRaised(await errorOf(volA.client.from('children').insert(child)), /valid, non-withdrawn consent/);
    expect(await serviceCount('children', 'id', child.id as string)).toBe(0);
  });

  it("rejects a child whose consent belongs to another village", async () => {
    const child = newChild({ consent_id: consentB });
    expectRaised(await errorOf(volA.client.from('children').insert(child)), /valid, non-withdrawn consent/);
    expect(await serviceCount('children', 'id', child.id as string)).toBe(0);
  });

  it('rejects a child with no consent or an unknown consent id', async () => {
    for (const consent_id of [null, randomUUID()]) {
      const child = newChild({ consent_id });
      expectRaised(await errorOf(volA.client.from('children').insert(child)), /valid, non-withdrawn consent/);
      expect(await serviceCount('children', 'id', child.id as string)).toBe(0);
    }
  });
});

describe('vetting before activation', () => {
  it('a coordinator cannot activate a volunteer before conduct and orientation are recorded', async () => {
    const c = coordPlain.client;
    expectRaised(
      await errorOf(c.from('profiles').update({ status: 'active' }).eq('id', applicant.id)),
      /cannot be activated before code of conduct/,
    );
    expectRaised(
      await errorOf(c.from('profiles').update({ status: 'active', conduct_signed_at: NOW }).eq('id', applicant.id)),
      /cannot be activated before code of conduct/,
    );
    expect(await serviceRow('profiles', applicant.id)).toMatchObject({
      status: 'pending',
      conduct_signed_at: null,
      orientation_done_at: null,
    });
    // Still locked out of child data.
    expect(await rows(applicant.client.from('children').select('id').eq('id', childA))).toEqual([]);
  });

  it('the coordinator can activate them once both are recorded', async () => {
    const c = coordPlain.client;
    expectOk(await errorOf(c.from('profiles').update(VETTED).eq('id', applicant.id)));
    expectOk(await errorOf(c.from('profiles').update({ status: 'active' }).eq('id', applicant.id)));
    expect(await serviceRow('profiles', applicant.id)).toMatchObject({ status: 'active' });
    expect(await ids(applicant.client.from('children').select('id').eq('id', childA))).toEqual([childA]);
  });
});

// These tests use their own users, so that if a guard is ever removed the promoted
// account can't change the outcome of the other tests.
describe('no self-promotion', () => {
  it('a volunteer cannot make themself an admin, coordinator or safeguarding lead', async () => {
    const c = climber.client;
    for (const change of [{ role: 'admin' }, { role: 'coordinator' }, { safeguarding_lead: true }]) {
      expectRaised(
        await errorOf(c.from('profiles').update(change).eq('id', climber.id)),
        /Only an admin can change role or safeguarding lead/,
      );
    }
    expect(await serviceRow('profiles', climber.id)).toMatchObject({ role: 'volunteer', safeguarding_lead: false });
  });

  it('a coordinator cannot promote themself or make someone a safeguarding lead', async () => {
    const c = climberCoord.client;
    expectRaised(
      await errorOf(c.from('profiles').update({ role: 'admin' }).eq('id', climberCoord.id)),
      /Only an admin can change role or safeguarding lead/,
    );
    expectRaised(
      await errorOf(c.from('profiles').update({ safeguarding_lead: true }).eq('id', climberCoord.id)),
      /Only an admin can change role or safeguarding lead/,
    );
    expectRaised(
      await errorOf(c.from('profiles').update({ safeguarding_lead: true }).eq('id', spare.id)),
      /Only an admin can change role or safeguarding lead/,
    );
    expect(await serviceRow('profiles', climberCoord.id)).toMatchObject({ role: 'coordinator', safeguarding_lead: false });
    expect(await serviceRow('profiles', spare.id)).toMatchObject({ safeguarding_lead: false });
  });

  it('an active volunteer cannot change their own vetting record', async () => {
    expectRaised(
      await errorOf(climber.client.from('profiles').update({ conduct_signed_at: null }).eq('id', climber.id)),
      /Only a coordinator or admin can change status or vetting/,
    );
  });

  it('a pending volunteer cannot activate themself', async () => {
    const { error } = await pending.client.from('profiles').update({ status: 'active' }).eq('id', pending.id);
    expect(error?.code).toBe('P0001');
    expect(await serviceRow('profiles', pending.id)).toMatchObject({ status: 'pending' });
  });

  it('a pending volunteer cannot record their own vetting and then activate themself', async () => {
    const c = selfStarter.client;
    expectRaised(
      await errorOf(c.from('profiles').update(VETTED).eq('id', selfStarter.id)),
      /Only a coordinator or admin can change status or vetting/,
    );
    expectRaised(
      await errorOf(c.from('profiles').update({ status: 'active', ...VETTED }).eq('id', selfStarter.id)),
      /Only a coordinator or admin can change status or vetting/,
    );
    expect(await serviceRow('profiles', selfStarter.id)).toMatchObject({
      status: 'pending',
      conduct_signed_at: null,
      orientation_done_at: null,
    });
    expect(await rows(c.from('children').select('id').eq('id', childA))).toEqual([]);
  });

  it('a disabled user cannot re-enable their own account', async () => {
    expectRaised(
      await errorOf(disabled.client.from('profiles').update({ status: 'active' }).eq('id', disabled.id)),
      /Only a coordinator or admin can change status or vetting/,
    );
    expect(await serviceRow('profiles', disabled.id)).toMatchObject({ status: 'disabled' });
    expect(await rows(disabled.client.from('children').select('id').eq('id', childA))).toEqual([]);
  });

  it('an admin can change roles and the safeguarding lead flag', async () => {
    expectOk(
      await errorOf(admin.client.from('profiles').update({ role: 'coordinator', safeguarding_lead: true }).eq('id', spare.id)),
    );
    expect(await serviceRow('profiles', spare.id)).toMatchObject({ role: 'coordinator', safeguarding_lead: true });
  });
});

describe('urgent concerns are visible only to the raiser and the safeguarding lead', () => {
  const concernA = randomUUID(); // raised by volA
  const concernA2 = randomUUID(); // raised by volA2
  const both = [concernA, concernA2];

  beforeAll(async () => {
    await setup(
      volA.client.from('urgent_concerns').insert({
        id: concernA,
        village_id: villageA,
        category: 'other',
        description: 'RLS test concern from volunteer A',
      }),
      'concern from volA',
    );
    await setup(
      volA2.client.from('urgent_concerns').insert({
        id: concernA2,
        village_id: villageA,
        category: 'medical',
        description: 'RLS test concern from volunteer A2',
      }),
      'concern from volA2',
    );
  });

  it('records a raised event for each new concern', async () => {
    const events = await setup<Row[]>(
      service.from('urgent_events').select('concern_id, actor').in('concern_id', both).eq('action', 'raised'),
      'urgent events',
    );
    expect(events).toHaveLength(2);
    expect(events).toContainEqual({ concern_id: concernA, actor: volA.id });
  });

  it('each volunteer sees only the concern they raised', async () => {
    expect(await ids(volA.client.from('urgent_concerns').select('id').in('id', both))).toEqual([concernA]);
    expect(await ids(volA2.client.from('urgent_concerns').select('id').in('id', both))).toEqual([concernA2]);
    const events = await rows(volA.client.from('urgent_events').select('concern_id').in('concern_id', both));
    expect(events.length).toBeGreaterThan(0);
    expect(events.every((event) => event.concern_id === concernA)).toBe(true);
  });

  it('a coordinator without the lead flag, an admin and another village see none', async () => {
    for (const user of [coordPlain, admin, volB, pending]) {
      expect(await rows(user.client.from('urgent_concerns').select('id').in('id', both)), user.label).toEqual([]);
      expect(await rows(user.client.from('urgent_events').select('id').in('concern_id', both)), user.label).toEqual([]);
    }
  });

  it('the safeguarding lead sees every concern and its events', async () => {
    expect(await ids(coordLead.client.from('urgent_concerns').select('id').in('id', both))).toEqual([...both].sort());
    const events = await rows(coordLead.client.from('urgent_events').select('concern_id').in('concern_id', both));
    expect(new Set(events.map((event) => event.concern_id))).toEqual(new Set(both));
  });

  it("a volunteer cannot raise a concern for another village or in someone else's name", async () => {
    const base = { category: 'other', description: 'should be rejected' };
    expectRlsDenied(
      await errorOf(volA.client.from('urgent_concerns').insert({ ...base, id: randomUUID(), village_id: villageB })),
    );
    expectRlsDenied(
      await errorOf(
        volA.client.from('urgent_concerns').insert({ ...base, id: randomUUID(), village_id: villageA, raised_by: volA2.id }),
      ),
    );
  });

  it('only the safeguarding lead can move a concern forward', async () => {
    expectRaised(
      await errorOf(coordPlain.client.rpc('update_concern', { p_id: concernA2, p_action: 'acknowledged' })),
      /Not allowed/,
    );
    expectRaised(
      await errorOf(volA.client.rpc('update_concern', { p_id: concernA, p_action: 'closed' })),
      /Not allowed/,
    );
    // A direct update matches no policy, so it changes nothing.
    await volA.client.from('urgent_concerns').update({ status: 'closed' }).eq('id', concernA);
    expect(await serviceRow('urgent_concerns', concernA)).toMatchObject({ status: 'open' });
    expect(await serviceRow('urgent_concerns', concernA2)).toMatchObject({ status: 'open' });

    expectOk(await errorOf(coordLead.client.rpc('update_concern', { p_id: concernA, p_action: 'acknowledged' })));
    expect(await serviceRow('urgent_concerns', concernA)).toMatchObject({
      status: 'acknowledged',
      acknowledged_by: coordLead.id,
    });
    const acknowledged = await setup<Row[]>(
      service.from('urgent_events').select('actor').eq('concern_id', concernA).eq('action', 'acknowledged'),
      'acknowledged event',
    );
    expect(acknowledged).toEqual([{ actor: coordLead.id }]);
  });
});

describe('admins have no routine access to child records', () => {
  it('an admin assigned to a village still gets zero rows from child data', async () => {
    const c = admin.client;
    expect(await rows(c.from('children').select('id').eq('village_id', villageA))).toEqual([]);
    expect(await rows(c.from('consents').select('id').eq('village_id', villageA))).toEqual([]);
    expect(await rows(c.from('households').select('id').eq('village_id', villageA))).toEqual([]);
    expect(await rows(c.from('assessments').select('id').eq('child_id', childA))).toEqual([]);
    expect(await rows(c.from('attendance').select('child_id').eq('child_id', childA))).toEqual([]);
    expect(await rows(c.from('migration_events').select('id').eq('village_id', villageA))).toEqual([]);
    expect(await rows(c.from('groups').select('id').eq('village_id', villageA))).toEqual([]);
  });

  it('an admin cannot create a child record', async () => {
    const child = newChild({ first_name: 'From admin' });
    expectRlsDenied(await errorOf(admin.client.from('children').insert(child)));
    expect(await serviceCount('children', 'id', child.id as string)).toBe(0);
  });

  it('the admin account itself works (positive control)', async () => {
    expect(await ids(admin.client.from('villages').select('id').eq('id', villageA))).toEqual([villageA]);
    expect(await rows(admin.client.from('audit_log').select('id').eq('entity_id', childA))).not.toEqual([]);
  });
});

describe('audit_log and migration_events are append-only', () => {
  it('no signed-in user can change or delete an audit_log row, admin included', async () => {
    const [entry] = await setup<Row[]>(
      service.from('audit_log').select('id, action').eq('entity', 'children').eq('entity_id', childA).limit(1),
      'audit row',
    );
    expect(entry).toBeDefined();
    for (const user of [admin, coordLead, volA]) {
      expectPrivilegeDenied(await errorOf(user.client.from('audit_log').update({ action: 'tampered' }).eq('id', entry.id)));
      expectPrivilegeDenied(await errorOf(user.client.from('audit_log').delete().eq('id', entry.id)));
    }
    expect(await serviceRow('audit_log', String(entry.id))).toMatchObject({ action: entry.action });
  });

  it('signed-in users cannot write audit_log rows directly', async () => {
    for (const user of [admin, volA]) {
      expectRlsDenied(
        await errorOf(user.client.from('audit_log').insert({ action: 'forged', entity: 'children', entity_id: childA })),
      );
    }
  });

  it('only admins can read the audit log', async () => {
    expect(await rows(volA.client.from('audit_log').select('id').eq('entity_id', childA))).toEqual([]);
    expect(await rows(coordLead.client.from('audit_log').select('id').eq('entity_id', childA))).toEqual([]);
  });

  it('a volunteer can record a migration event but nobody can change or delete it', async () => {
    const id = randomUUID();
    expectOk(
      await errorOf(
        volA.client.from('migration_events').insert({
          id,
          village_id: villageA,
          household_id: householdA,
          child_id: childA,
          origin: 'Jalna',
          destination: 'Nashik',
          period_text: 'Unknown',
        }),
      ),
    );
    for (const user of [volA, coordLead, admin]) {
      expectPrivilegeDenied(
        await errorOf(user.client.from('migration_events').update({ destination: 'Changed' }).eq('id', id)),
      );
      expectPrivilegeDenied(await errorOf(user.client.from('migration_events').delete().eq('id', id)));
    }
    expect(await serviceRow('migration_events', id)).toMatchObject({ destination: 'Nashik', recorded_by: volA.id });
  });
});

describe('withdraw_consent', () => {
  it('only a volunteer or coordinator in the family’s village can withdraw', async () => {
    expectRaised(await errorOf(volB.client.rpc('withdraw_consent', { p_consent: consentToWithdraw })), /Not allowed/);
    expectRaised(await errorOf(admin.client.rpc('withdraw_consent', { p_consent: consentToWithdraw })), /Not allowed/);
    expectRaised(await errorOf(pending.client.rpc('withdraw_consent', { p_consent: consentToWithdraw })), /Not allowed/);
    expect(await serviceRow('consents', consentToWithdraw)).toMatchObject({ withdrawn_at: null });
    expect(await serviceRow('children', childW)).toMatchObject({ first_name: 'Ravi', status: 'active' });
  });

  it("blanks the child's personal fields and blocks new children on that consent", async () => {
    expectOk(await errorOf(volA.client.rpc('withdraw_consent', { p_consent: consentToWithdraw })));

    const [child] = await rows(
      volA.client.from('children').select('status, first_name, birth_year, home_language, group_id').eq('id', childW),
    );
    expect(child).toEqual({
      status: 'withdrawn',
      first_name: 'Withdrawn',
      birth_year: null,
      home_language: null,
      group_id: null,
    });
    expect((await serviceRow('consents', consentToWithdraw))?.withdrawn_at).not.toBeNull();
    // Other families are untouched.
    expect(await serviceRow('children', childA)).toMatchObject({ first_name: 'Meera', status: 'active' });

    const audit = await setup<Row[]>(
      service.from('audit_log').select('actor').eq('action', 'consent_withdrawn').eq('entity_id', consentToWithdraw),
      'withdrawal audit',
    );
    expect(audit).toEqual([{ actor: volA.id }]);

    const another = newChild({ household_id: householdW, consent_id: consentToWithdraw });
    expectRaised(await errorOf(volA.client.from('children').insert(another)), /valid, non-withdrawn consent/);
  });
});

describe('idempotent session writes', () => {
  it('upserting the same session id twice leaves one row with the latest values', async () => {
    const id = randomUUID();
    const session = { id, group_id: groupA, volunteer_id: volA.id, started_at: NOW };
    expectOk(await errorOf(volA.client.from('sessions').upsert({ ...session, note: 'first try' }, { onConflict: 'id' })));
    expectOk(
      await errorOf(
        volA.client.from('sessions').upsert({ ...session, note: 'retry', mood: 3, ended_at: NOW }, { onConflict: 'id' }),
      ),
    );
    const saved = await setup<Row[]>(service.from('sessions').select('note, mood').eq('id', id), 'sessions');
    expect(saved).toEqual([{ note: 'retry', mood: 3 }]);

    // A plain insert with the same id is a primary key conflict, never a second row.
    const duplicate = await errorOf(volA.client.from('sessions').insert(session));
    expect(duplicate?.code).toBe('23505');
    expect(await serviceCount('sessions', 'id', id)).toBe(1);
  });

  it('retried attendance for the same child and session stays one row', async () => {
    const id = randomUUID();
    await setup(
      volA.client.from('sessions').upsert({ id, group_id: groupA, volunteer_id: volA.id, started_at: NOW }),
      'session for attendance',
    );
    const mark = (present: boolean) =>
      errorOf(
        volA.client
          .from('attendance')
          .upsert({ session_id: id, child_id: childA, present }, { onConflict: 'session_id,child_id' }),
      );
    expectOk(await mark(false));
    expectOk(await mark(true));
    const saved = await setup<Row[]>(service.from('attendance').select('child_id, present').eq('session_id', id), 'attendance');
    expect(saved).toEqual([{ child_id: childA, present: true }]);
  });

  it("a session can't be written for another village's group or in someone else's name", async () => {
    const started_at = NOW;
    expectRlsDenied(
      await errorOf(
        volB.client.from('sessions').upsert({ id: randomUUID(), group_id: groupA, volunteer_id: volB.id, started_at }),
      ),
    );
    expectRlsDenied(
      await errorOf(
        volA.client.from('sessions').upsert({ id: randomUUID(), group_id: groupA, volunteer_id: volA2.id, started_at }),
      ),
    );
    // volB cannot overwrite volA's existing session either.
    const { error } = await volB.client
      .from('sessions')
      .upsert({ id: sessionA, group_id: groupA, volunteer_id: volB.id, started_at, note: 'hijack' });
    expect(error).not.toBeNull();
    expect(await serviceRow('sessions', sessionA)).toMatchObject({ volunteer_id: volA.id, note: null });
  });
});
