import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  // The database webhook must be authenticated before processing a concern.
  const secret = Deno.env.get('WEBHOOK_SECRET');
  if (!secret) {
    return new Response(JSON.stringify({ error: 'Webhook is not configured' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  const authHeader = req.headers.get('x-webhook-secret') || req.headers.get('authorization');
  if (authHeader !== secret && authHeader !== `Bearer ${secret}`) {
    return new Response(JSON.stringify({ error: 'Unauthorized webhook' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const body = await req.json();
    const concern = body.record;
    if (!concern || !concern.id) {
      return new Response(JSON.stringify({ error: 'Missing record in webhook body' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const admin = createClient(supabaseUrl, serviceKey);

    // Provider delivery is intentionally log-only until a human configures a
    // supported SMS gateway. Never log contact details or concern descriptions.
    console.log('[ALERT (log-only)]', concern.id);

    // Insert alert_sent event into urgent_events
    await admin.from('urgent_events').insert({
      concern_id: concern.id,
      action: 'alert_sent',
      note: 'log-only mode (SMS provider integration is not configured)'
    });

    return new Response(JSON.stringify({ success: true, mode: 'log-only' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch {
    console.error('Error in notify-urgent');
    return new Response(JSON.stringify({ error: 'Unable to process urgent alert' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
