// Edge Function: translate-category
//
// Translates a short menu category/section name (e.g. "Breakfast",
// "Starters & Salads") into a list of target languages. Separate from
// translate-item since category names are short labels, not full
// dish descriptions, and get a simpler prompt suited to that.
//
// Requires the caller to be an authenticated admin session.
//
// Required secrets: SB_URL, SB_ANON_KEY, ANTHROPIC_API_KEY

import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Not authenticated' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const userClient = createClient(
      Deno.env.get('SB_URL')!,
      Deno.env.get('SB_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )
    const { data: userData, error: userErr } = await userClient.auth.getUser()
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: 'Not authenticated' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { name, targetLanguages } = await req.json()
    if (!name || !Array.isArray(targetLanguages) || !targetLanguages.length) {
      return new Response(JSON.stringify({ error: 'name and targetLanguages are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const langList = targetLanguages.map((l: any) => `- ${l.code}: ${l.native_name}`).join('\n')
    const exampleShape = targetLanguages.map((l: any) => `"${l.code}":"..."`).join(',')

    const prompt = `Translate this restaurant menu category/section name into each of the following languages. Keep it short — this is a section heading on a menu (like "Breakfast" or "Starters"), not a sentence.

Target languages (use these exact keys in your response):
${langList}

Return ONLY a raw JSON object, no markdown fences, no preamble, no explanation, in exactly this shape:
{${exampleShape}}

Category name to translate: ${name}`

    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 500,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!anthropicRes.ok) {
      const errText = await anthropicRes.text()
      return new Response(JSON.stringify({ error: 'Translation request failed', detail: errText }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const anthropicData = await anthropicRes.json()
    const text = anthropicData.content
      .filter((b: any) => b.type === 'text')
      .map((b: any) => b.text)
      .join('')
    const clean = text.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(clean)

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Unexpected error', detail: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
