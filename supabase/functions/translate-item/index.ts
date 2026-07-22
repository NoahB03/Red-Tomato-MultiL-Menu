// Edge Function: translate-item
//
// Takes an English dish name + description and a list of target languages
// (code + native name), and returns the description translated into each.
// The dish name is never translated.
//
// Requires the caller to be an authenticated admin session.
//
// Required secrets:
//   SB_URL, SB_ANON_KEY     - for verifying the caller's session
//   ANTHROPIC_API_KEY       - your Anthropic API key (console.anthropic.com)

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

    const { name, description, targetLanguages } = await req.json()
    if (!name || !description || !Array.isArray(targetLanguages) || !targetLanguages.length) {
      return new Response(JSON.stringify({ error: 'name, description, and targetLanguages are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const langList = targetLanguages.map((l: any) => `- ${l.code}: ${l.native_name}`).join('\n')
    const exampleShape = targetLanguages
      .map((l: any) => `"${l.code}":{"description":"..."}`)
      .join(',')

    const prompt = `Translate this restaurant menu item description from English into each of the following languages. Keep the tone natural for a menu — concise and appetizing, not a literal word-for-word translation. Do NOT translate the dish name itself; only translate the description text below.

Target languages (use these exact keys in your response):
${langList}

Return ONLY a raw JSON object, no markdown fences, no preamble, no explanation, in exactly this shape:
{${exampleShape}}

Dish name (do not translate, for context only): ${name}
Description to translate: ${description}`

    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1500,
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

    const result: Record<string, { name: string; description: string }> = {}
    for (const lang of targetLanguages) {
      if (parsed[lang.code]) {
        result[lang.code] = { name, description: parsed[lang.code].description }
      }
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Unexpected error', detail: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
