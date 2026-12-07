import { createClient } from '@supabase/supabase-js'
import { createServerClient as createSSRServerClient, createBrowserClient as createSSRBrowserClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// For use in Next.js route handlers and server components.
// Uses the service key (bypasses RLS) but reads the user session from cookies,
// so auth.getUser() returns the authenticated user correctly.
export function createServerClient() {
  const cookieStore = cookies()
  return createSSRServerClient(supabaseUrl, process.env.SUPABASE_SERVICE_KEY!, {
    cookies: {
      get(name: string) { return cookieStore.get(name)?.value },
      set(_name: string, _value: string, _options: CookieOptions) {},
      remove(_name: string, _options: CookieOptions) {},
    },
  })
}

// For use in cron routes and other server-side contexts without cookie/session needs.
// Bypasses RLS via the service key; never call auth.getUser() on this client.
export function createServiceClient() {
  return createClient(supabaseUrl, process.env.SUPABASE_SERVICE_KEY!, {
    auth: { persistSession: false },
  })
}

export function createBrowserClient() {
  return createSSRBrowserClient(supabaseUrl, supabaseAnonKey)
}
