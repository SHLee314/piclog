import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatPostDate } from '../lib/formatDate'
import {
  fetchPostById,
  getErrorMessage,
  isSupabaseConfigured,
  type PostRow,
} from '../lib/posts'

export function PostDetail() {
  const { id } = useParams<{ id: string }>()
  const [post, setPost] = useState<PostRow | null | undefined>(undefined)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) {
      setPost(null)
      setLoadError(null)
      return
    }

    let cancelled = false

    ;(async () => {
      try {
        if (!isSupabaseConfigured()) {
          if (!cancelled) {
            setLoadError(
              'Supabase 연결 정보가 없습니다. .env 파일을 확인하세요.',
            )
            setPost(null)
          }
          return
        }
        const row = await fetchPostById(id)
        if (!cancelled) {
          setPost(row)
          setLoadError(null)
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(getErrorMessage(e))
          setPost(null)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [id])

  if (post === undefined) {
    return (
      <div
        className="rounded-2xl bg-card px-6 py-16 text-center shadow-editorial"
        role="status"
        aria-live="polite"
      >
        <p className="text-on-surface-muted">불러오는 중…</p>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="rounded-2xl bg-card px-6 py-12 text-center shadow-editorial">
        <h1 className="font-piclog-display text-xl font-bold text-on-surface">
          글을 불러오지 못했습니다
        </h1>
        <p className="mx-auto mt-3 max-w-md break-words text-sm text-on-surface-muted">
          {loadError}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex touch-manipulation items-center justify-center rounded-xl border border-surface-low bg-background px-4 py-2.5 text-sm font-semibold text-primary transition-[background-color,color] duration-200 ease-out hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          목록으로 돌아가기
        </Link>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="rounded-2xl bg-card px-6 py-12 text-center shadow-editorial">
        <h1 className="font-piclog-display text-xl font-bold text-on-surface">
          글을 찾을 수 없습니다
        </h1>
        <p className="mt-2 text-on-surface-muted">
          링크가 잘못되었거나 삭제되었을 수 있습니다.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex touch-manipulation items-center justify-center rounded-xl border border-surface-low bg-background px-4 py-2.5 text-sm font-semibold text-primary transition-[background-color,color] duration-200 ease-out hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          목록으로 돌아가기
        </Link>
      </div>
    )
  }

  return (
    <article className="space-y-6">
      <div className="space-y-2">
        <Link
          to="/"
          className="inline-flex touch-manipulation items-center gap-1 text-sm font-medium text-primary transition-colors duration-200 ease-out hover:text-[#005e57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          ← 목록으로 돌아가기
        </Link>
        <h1 className="font-piclog-display text-pretty text-3xl font-extrabold tracking-tight text-on-surface sm:text-[2.25rem]">
          {post.title}
        </h1>
        <p className="text-sm tabular-nums text-on-surface-muted">
          <time dateTime={post.created_at}>
            {formatPostDate(post.created_at)}
          </time>
        </p>
      </div>

      {post.image_url ? (
        <figure className="overflow-hidden rounded-2xl bg-surface-low shadow-editorial">
          <img
            src={post.image_url}
            alt=""
            width={1200}
            height={900}
            decoding="async"
            className="max-h-[70vh] w-full object-contain"
          />
        </figure>
      ) : null}

      <div className="rounded-2xl bg-card px-5 py-6 shadow-editorial sm:px-8 sm:py-8">
        <p className="whitespace-pre-wrap break-words text-[1.0625rem] leading-[1.75] text-on-surface">
          {post.body}
        </p>
      </div>
    </article>
  )
}
