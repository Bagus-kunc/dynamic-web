/// <reference lib="deno.ns" />
import { createClient } from "supabase"
import { corsHeaders } from "../_shared/cors.ts"
import { handleGet } from "./handler/get.ts"
import { handlePost } from "./handler/post.ts"
import { handlePut } from "./handler/put.ts"
import { handleDelete } from "./handler/delete.ts"

// Using Deno.serve for modern Edge Function support
Deno.serve(async (req: Request) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Parse payload with a fallback for empty bodies
    let payload;
    try {
      if (req.method === 'POST') {
        payload = await req.json()
      } else {
        payload = { action: 'fetch' }
      }
    } catch (_e) {
      payload = { action: 'fetch' }
    }

    const { action, ...data } = payload

    console.log(`Executing action: ${action}`, data)

    let result: { data: any; error: any }

    switch (action) {
      case 'fetch':
        result = await handleGet(supabaseClient)
        break

      case 'add':
        result = await handlePost(supabaseClient, data)
        break

      case 'update':
      case 'reorder':
        result = await handlePut(supabaseClient, action, data)
        break

      case 'delete':
        result = await handleDelete(supabaseClient, data)
        break

      default:
        throw new Error(`Unknown action: ${action}`)
    }

    if (result.error) {
      console.error(`Error in action ${action}:`, result.error)
      throw result.error
    }

    return new Response(JSON.stringify(result.data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (err) {
    const error = err as Error
    const message = error?.message || String(err)
    console.error('Function error:', message)
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
