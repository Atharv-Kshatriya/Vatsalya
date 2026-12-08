import { db, OutboxItem } from './db';
import { encryptPayload, decryptPayload } from './secureStore';
import { supabase } from './supabase';

type OutboxRow = { id?: string; session_id?: string; child_id?: string; [key: string]: unknown };

export async function enqueue(
  table: OutboxItem['table'],
  row: OutboxRow,
  priority: 0 | 1 = 1
): Promise<string> {
  const opId =
    table === 'attendance'
      ? `${row.session_id}_${row.child_id}`
      : row.id || crypto.randomUUID();

  if (!row.id && table !== 'attendance') {
    row.id = opId;
  }

  const encrypted = await encryptPayload(row);

  await db.outbox.add({
    opId,
    table,
    priority,
    payload: encrypted,
    status: 'pending',
    tries: 0,
    createdAt: Date.now(),
  });

  // Optimistic sync trigger if connected
  if (navigator.onLine) {
    syncNow().catch((err) => console.warn('Background sync deferred:', err));
  }

  return opId;
}

export async function syncNow(): Promise<{ synced: number; failed: number }> {
  if (!navigator.onLine) {
    return { synced: 0, failed: 0 };
  }

  // Order by priority (0 first), then seq ascending
  const items = await db.outbox
    .where('status')
    .equals('pending')
    .sortBy('priority');

  let synced = 0;
  let failed = 0;

  for (const item of items) {
    try {
      const row = await decryptPayload(item.payload);
      const onConflict =
        item.table === 'attendance' ? 'session_id,child_id' : 'id';

      const { error } = await supabase
        .from(item.table)
        .upsert(row, { onConflict });

      if (error) {
        const isClientError = error.code?.startsWith('4') || error.code === 'P0001';
        if (isClientError) {
          await db.outbox.update(item.seq!, {
            status: 'failed',
            lastError: error.message,
          });
          failed++;
        } else {
          // Network / 5xx error -> exponential retry
          const tries = item.tries + 1;
          if (tries >= 5) {
            await db.outbox.update(item.seq!, {
              status: 'failed',
              tries,
              lastError: 'Maximum retry limit reached.',
            });
            failed++;
          } else {
            await db.outbox.update(item.seq!, { tries });
          }
        }
      } else {
        // Success
        await db.outbox.update(item.seq!, {
          status: 'synced',
          lastError: undefined,
        });
        synced++;
      }
    } catch (err) {
      await db.outbox.update(item.seq!, {
        tries: item.tries + 1,
        lastError: (err instanceof Error && err.message) || 'Decryption/sync error',
      });
      failed++;
    }
  }

  return { synced, failed };
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    syncNow().catch(() => {});
  });
}
