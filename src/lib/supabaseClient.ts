import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL ?? ''
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

export function isSupabaseConfigured(): boolean {
  return Boolean(url.trim() && anonKey.trim())
}

/** Browser client (anon / publishable key). */
export const supabase = createClient(url, anonKey)
