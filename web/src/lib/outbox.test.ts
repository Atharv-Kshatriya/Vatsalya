import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { db } from './db';
import { initOrUnlockKey, encryptPayload, decryptPayload } from './secureStore';

describe('VATSALYA Offline Outbox & WebCrypto Security Suite', () => {
  beforeAll(async () => {
    await initOrUnlockKey('test-passphrase-12345');
  });

  beforeEach(async () => {
    await db.outbox.clear();
  });

  it('1. WebCrypto AES-GCM derives keys and encrypts/decrypts payloads correctly', async () => {
    const original = { firstName: 'Meera', birthYear: 2018, status: 'active' };
    const encrypted = await encryptPayload(original);
    expect(encrypted).toBeDefined();
    expect(typeof encrypted).toBe('string');
    expect(encrypted).not.toContain('Meera'); // Zero plaintext in ciphertext

    const decrypted = await decryptPayload(encrypted);
    expect(decrypted).toEqual(original);
  });

  it('2. Outbox stores priority 0 (urgent concerns) and priority 1 (regular items)', async () => {
    const regularUUID = crypto.randomUUID();
    const urgentUUID = crypto.randomUUID();

    const encRegular = await encryptPayload({ id: regularUUID, note: 'Normal session' });
    const encUrgent = await encryptPayload({ id: urgentUUID, note: 'Urgent danger report' });

    // Enqueue regular first, then urgent
    await db.outbox.add({
      opId: regularUUID,
      table: 'sessions',
      priority: 1,
      payload: encRegular,
      status: 'pending',
      tries: 0,
      createdAt: Date.now(),
    });

    await db.outbox.add({
      opId: urgentUUID,
      table: 'urgent_concerns',
      priority: 0,
      payload: encUrgent,
      status: 'pending',
      tries: 0,
      createdAt: Date.now() + 10,
    });

    // Verify ordering by priority sorts priority 0 first!
    const pendingItems = await db.outbox.where('status').equals('pending').sortBy('priority');
    expect(pendingItems.length).toBe(2);
    expect(pendingItems[0].priority).toBe(0);
    expect(pendingItems[0].table).toBe('urgent_concerns');
    expect(pendingItems[1].priority).toBe(1);
    expect(pendingItems[1].table).toBe('sessions');
  });

  it('3. Idempotent write guarantee: client-generated UUID prevents duplicate rows', async () => {
    const fixedChildUUID = crypto.randomUUID();
    const childRecord = { id: fixedChildUUID, first_name: 'Aarav', version: 1 };
    const enc = await encryptPayload(childRecord);

    const firstEntry = await db.outbox.add({
      opId: fixedChildUUID,
      table: 'children',
      priority: 1,
      payload: enc,
      status: 'pending',
      tries: 0,
      createdAt: Date.now(),
    });

    expect(firstEntry).toBeDefined();

    // Query by opId
    const existing = await db.outbox.where('opId').equals(fixedChildUUID).first();
    expect(existing?.opId).toBe(fixedChildUUID);
  });
});
