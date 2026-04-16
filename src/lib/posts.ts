import { supabase, isSupabaseConfigured } from './supabaseClient'

export { isSupabaseConfigured } from './supabaseClient'

/** Matches Supabase `public.posts` row shape. */
export type PostRow = {
  id: string
  title: string
  body: string
  image_url: string | null
  created_at: string
}

const BUCKET = 'post-images'

export function assertSupabaseConfigured(): void {
  if (!isSupabaseConfigured()) {
    throw new Error(
      'Supabase 환경 변수가 없습니다. .env에 VITE_SUPABASE_URL과 VITE_SUPABASE_ANON_KEY를 설정하세요.',
    )
  }
}

function normalizeRow(row: Record<string, unknown>): PostRow {
  return {
    id: String(row.id),
    title: String(row.title),
    body: String(row.body),
    image_url: row.image_url == null ? null : String(row.image_url),
    created_at: String(row.created_at),
  }
}

function safeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? 'image'
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_')
  return (cleaned.slice(0, 120) || 'image')
}

export function getErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err) {
    const m = (err as { message: unknown }).message
    if (typeof m === 'string' && m.trim()) return m
  }
  if (err instanceof Error && err.message) return err.message
  return '요청을 처리하지 못했습니다. 잠시 후 다시 시도하세요.'
}

export async function fetchPostList(): Promise<PostRow[]> {
  assertSupabaseConfigured()
  const { data, error } = await supabase
    .from('posts')
    .select('id, title, body, image_url, created_at')
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map((row) => normalizeRow(row as Record<string, unknown>))
}

export async function fetchPostById(id: string): Promise<PostRow | null> {
  assertSupabaseConfigured()
  const { data, error } = await supabase
    .from('posts')
    .select('id, title, body, image_url, created_at')
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  if (!data) return null
  return normalizeRow(data as Record<string, unknown>)
}

export async function createPost(input: {
  title: string
  body: string
  imageFile: File | null
}): Promise<PostRow> {
  assertSupabaseConfigured()

  let image_url: string | null = null

  if (input.imageFile && input.imageFile.size > 0) {
    const path = `${crypto.randomUUID()}/${safeFileName(input.imageFile.name)}`
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, input.imageFile, {
        contentType: input.imageFile.type || 'application/octet-stream',
        upsert: false,
      })
    if (uploadError) throw uploadError

    const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path)
    image_url = pub.publicUrl
  }

  const { data, error } = await supabase
    .from('posts')
    .insert({
      title: input.title.trim(),
      body: input.body.trim(),
      image_url,
    })
    .select('id, title, body, image_url, created_at')
    .single()

  if (error) throw error
  return normalizeRow(data as Record<string, unknown>)
}
