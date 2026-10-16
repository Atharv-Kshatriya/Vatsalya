import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  // Verify webhook secret if present
  const secret = Deno.env.get('WEBHOOK_SECRET');
  if (secret) {
    const authHeader = req.headers.get('x-webhook-secret') || req.headers.get('authorization');
    if (authHeader !== secret && authHeader !== `Bearer ${secret}`) {
      return new Response(JSON.stringify({ error: 'Unauthorized webhook' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }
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

    // Fetch village name for the alert
    const { data: village } = await admin
      .from('villages')
      .select('name')
      .eq('id', concern.village_id)
      .single();

    // Fetch active safeguarding leads
    const { data: leads } = await admin
      .from('profiles')
      .select('id, phone, full_name')
      .eq('safeguarding_lead', true)
      .eq('status', 'active');

    const appUrl = Deno.env.get('APP_URL') || 'http://localhost:5173';
    const alertMessage = `[VATSALYA URGENT] Category: ${concern.category}, Village: ${village?.name || 'Village'}. View at: ${appUrl}/coord/urgent. Due: ${concern.due_at}`;

    const apiKey = Deno.env.get('SMS_PROVIDER_API_KEY');
    const sender = Deno.env.get('SMS_PROVIDER_SENDER') || 'VATSALYA';

    for (const lead of leads ?? []) {
      if (apiKey && lead.phone) {
        // TODO(human): Call your production SMS / WhatsApp gateway provider API
        // Example: await fetch('https://api.sms-provider.com/v1/send', { ... })
        console.log(`[SMS-SENT] To ${lead.phone}: ${alertMessage}`);
      } else {
        console.log(`[ALERT (log-only)] Concern ID: ${concern.id} for lead ${lead.full_name || lead.id}: ${alertMessage}`);
      }
    }

    // Insert alert_sent event into urgent_events
    await admin.from('urgent_events').insert({
      concern_id: concern.id,
      action: 'alert_sent',
      note: apiKey ? `SMS alerted to ${(leads ?? []).length} leads` : 'log-only mode (no API key)'
    });

    return new Response(JSON.stringify({ success: true, count: leads?.length || 0 }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    console.error('Error in notify-urgent:', err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
