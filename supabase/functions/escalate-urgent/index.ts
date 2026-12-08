import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const secret = Deno.env.get('WEBHOOK_SECRET');
  if (!secret) {
    return new Response(JSON.stringify({ error: 'Scheduler is not configured' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  const authHeader = req.headers.get('x-webhook-secret') || req.headers.get('authorization');
  if (authHeader !== secret && authHeader !== `Bearer ${secret}`) {
    return new Response(JSON.stringify({ error: 'Unauthorized scheduler request' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const admin = createClient(supabaseUrl, serviceKey);

    const now = new Date().toISOString();

    // Query open concerns that have passed due_at (1 hour SLA)
    const { data: expired, error } = await admin
      .from('urgent_concerns')
      .select('id, category, village_id, due_at')
      .eq('status', 'open')
      .lt('due_at', now);

    if (error) {
      throw error;
    }

    const escalatedCount = expired?.length || 0;

    for (const concern of expired || []) {
      // Update status to escalated
      await admin
        .from('urgent_concerns')
        .update({ status: 'escalated' })
        .eq('id', concern.id);

      // Record escalated event
      await admin.from('urgent_events').insert({
        concern_id: concern.id,
        action: 'escalated',
        note: `System SLA escalation: unacknowledged after 1 hour (due ${concern.due_at})`
      });

      console.log(`[ESCALATED] Concern ${concern.id} breached SLA.`);
    }

    return new Response(JSON.stringify({ success: true, escalated: escalatedCount }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    console.error('Error in escalate-urgent');
    return new Response(JSON.stringify({ error: 'Unable to escalate urgent concerns' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
