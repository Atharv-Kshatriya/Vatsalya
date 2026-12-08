import Dexie, { Table } from 'dexie';

export interface OutboxItem {
  seq?: number;
  opId: string; // equals the row's primary key (client UUID)
  table:
    | 'consents'
    | 'households'
    | 'children'
    | 'migration_events'
    | 'assessments'
    | 'session_plans'
    | 'sessions'
    | 'attendance'
    | 'child_skill_progress'
    | 'urgent_concerns';
  priority: 0 | 1; // 0 = urgent concern, 1 = everything else
  payload: string; // AES-GCM encrypted JSON
  status: 'pending' | 'failed' | 'synced';
  tries: number;
  lastError?: string;
  createdAt: number;
}

export class VatsalyaDB extends Dexie {
  kv!: Table<{ key: string; value: string }>;
  children!: Table<Record<string, unknown>>; // cache of own children
  groups!: Table<Record<string, unknown>>;
  plans!: Table<Record<string, unknown>>;
  lessons!: Table<Record<string, unknown>>;
  skills!: Table<Record<string, unknown>>;
  drafts!: Table<Record<string, unknown>>; // in-progress forms
  outbox!: Table<OutboxItem, number>;

  constructor() {
    super('vatsalya');
    this.version(1).stores({
      kv: 'key',
      children: 'id, village_id, group_id',
      groups: 'id, village_id',
      plans: 'id, group_id, plan_date',
      lessons: 'id, skill_id, kind',
      skills: 'id, subject',
      drafts: 'id, kind, updated_at',
      outbox: '++seq, opId, priority, status, createdAt',
    });
  }
}

export const db = new VatsalyaDB();
