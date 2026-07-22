// Edge Function: verify-pin
//
// Receives a 4-digit PIN from the admin login screen. Compares it against
// the bcrypt hash stored in the admin_pin table (which the browser can
// never read directly — RLS blocks it). If it matches, signs in the
// hidden admin account and returns a real Supabase session to the browser.
//
// Required secrets (set via `supabase secrets set` or the dashboard):
//   SB_URL                - your project URL
//   SB_SERVICE_ROLE_KEY   - service role key (Project Settings > API)
//   ADMIN_EMAIL           - the hidden admin account email
//   ADMIN_PASSWORD        - the hidden admin account password

import { createClient } from 'npm:@supabase/supabase-js@2'
import bcrypt from 'npm:bcryptjs@2'
import { corsHeaders } from '../_shared/cors.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { pin } = await req.json()

    if (!pin || typeof pin !== 'string' || !/^\d{4}$/.test(pin)) {
      return new Response(JSON.stringify({ error: 'Invalid PIN format' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const admin = createClient(
      Deno.env.get('SB_URL')!,
      Deno.env.get('SB_SERVICE_ROLE_KEY')!
    )

    const { data: pinRow, error: pinErr } = await admin
      .from('admin_pin')
      .select('pin_hash')
      .eq('id', 1)
      .single()

    if (pinErr || !pinRow) {
      return new Response(JSON.stringify({ error: 'PIN not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const isMatch = await bcrypt.compare(pin, pinRow.pin_hash)
    if (!isMatch) {
      // Generic error — never confirm/deny which part was wrong
      return new Response(JSON.stringify({ error: 'Incorrect PIN' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: signInData, error: signInErr } = await admin.auth.signInWithPassword({
      email: Deno.env.get('ADMIN_EMAIL')!,
      password: Deno.env.get('ADMIN_PASSWORD')!,
    })

    if (signInErr || !signInData.session) {
      return new Response(JSON.stringify({ error: 'Could not start admin session' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(
      JSON.stringify({
        access_token: signInData.session.access_token,
        refresh_token: signInData.session.refresh_token,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Unexpected error', detail: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
