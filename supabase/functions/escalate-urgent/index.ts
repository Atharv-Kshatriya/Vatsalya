import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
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
  } catch (err: any) {
    console.error('Error in escalate-urgent:', err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
