import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { NewsRandomLine } from '../components/NewsRandomLine'
import { formatPostDate } from '../lib/formatDate'
import {
  fetchPostList,
  getErrorMessage,
  isSupabaseConfigured,
  type PostRow,
} from '../lib/posts'

export function Home() {
  const [posts, setPosts] = useState<PostRow[] | undefined>(undefined)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      try {
        if (!isSupabaseConfigured()) {
          if (!cancelled) {
            setLoadError(
              'Supabase 연결 정보가 없습니다. 프로젝트 루트의 .env를 확인하세요.',
            )
            setPosts([])
          }
          return
        }
        const list = await fetchPostList()
        if (!cancelled) {
          setPosts(list)
          setLoadError(null)
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(getErrorMessage(e))
          setPosts([])
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  let body: ReactNode

  if (posts === undefined) {
    body = (
      <div
        className="rounded-2xl bg-card px-6 py-16 text-center shadow-editorial"
        role="status"
        aria-live="polite"
      >
        <p className="text-on-surface-muted">불러오는 중…</p>
      </div>
    )
  } else if (loadError) {
    body = (
      <div className="rounded-2xl bg-card px-6 py-12 text-center shadow-editorial">
        <h1 className="font-piclog-display text-xl font-bold text-on-surface">
          목록을 불러오지 못했습니다
        </h1>
        <p className="mx-auto mt-3 max-w-md break-words text-sm text-on-surface-muted">
          {loadError}
        </p>
        <p className="mx-auto mt-4 max-w-md text-xs text-on-surface-muted">
          Supabase SQL Editor에서{' '}
          <code className="rounded bg-surface-low px-1 py-0.5">
            supabase/schema.sql
          </code>
          을 실행했는지, Storage 버킷{' '}
          <code className="rounded bg-surface-low px-1 py-0.5">
            post-images
          </code>
          가 있는지 확인하세요.
        </p>
        <Link
          to="/compose"
          className="mt-8 inline-flex touch-manipulation items-center justify-center rounded-xl border border-surface-low bg-background px-5 py-3 text-sm font-semibold text-primary transition-[background-color] duration-200 ease-out hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          글 작성 화면으로
        </Link>
      </div>
    )
  } else if (posts.length === 0) {
    body = (
      <div className="rounded-2xl bg-card px-6 py-16 text-center shadow-editorial">
        <h1 className="font-piclog-display text-pretty text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">
          아직 기록이 없습니다
        </h1>
        <p className="mx-auto mt-3 max-w-md text-on-surface-muted">
          첫 글을 남겨 보세요. 이미지는 넣어도 되고, 텍스트만으로도 충분합니다.
        </p>
        <Link
          to="/compose"
          className="mt-8 inline-flex touch-manipulation items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-editorial transition-[background-color,transform] duration-200 ease-out hover:bg-[#005e57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.98]"
        >
          글 작성하기
        </Link>
      </div>
    )
  } else {
    body = (
      <div className="space-y-8">
        <div>
          <h1 className="font-piclog-display text-pretty text-3xl font-extrabold tracking-tight text-on-surface sm:text-[2.25rem] sm:leading-tight">
            최근 기록
          </h1>
          <p className="mt-2 max-w-xl text-on-surface-muted">
            새 글이 위에 쌓입니다. 카드를 눌러 전체 내용을 확인하세요.
          </p>
        </div>

        <ul className="space-y-4">
          {posts.map((post) => {
            const hasImage = Boolean(post.image_url)
            return (
              <li key={post.id}>
                <article
                  className={`overflow-hidden rounded-2xl bg-card shadow-editorial transition-[box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-18px_rgb(45_52_53_/_0.08)] ${
                    hasImage
                      ? ''
                      : 'border-l-[3px] border-primary-container pl-5 sm:pl-6'
                  }`}
                >
                  <Link
                    to={`/p/${post.id}`}
                    className={`group flex min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                      hasImage
                        ? 'flex-col gap-0 sm:flex-row sm:items-stretch'
                        : 'flex-col gap-3 px-5 py-6 sm:px-7 sm:py-8'
                    }`}
                  >
                    {hasImage && post.image_url ? (
                      <div className="relative aspect-[4/3] w-full shrink-0 bg-surface-low sm:aspect-auto sm:h-auto sm:w-44">
                        <img
                          src={post.image_url}
                          alt=""
                          width={352}
                          height={264}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover sm:absolute sm:inset-0 sm:h-full sm:w-full"
                        />
                      </div>
                    ) : null}
                    <div
                      className={`min-w-0 flex-1 ${hasImage ? 'space-y-2 px-5 py-5 sm:px-7 sm:py-6' : ''}`}
                    >
                      <h2
                        className={`font-piclog-display text-pretty font-bold tracking-tight text-on-surface transition-colors duration-200 ease-out group-hover:text-primary ${
                          hasImage ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
                        }`}
                      >
                        {post.title}
                      </h2>
                      <p className="line-clamp-3 break-words text-[0.9375rem] leading-relaxed text-on-surface-muted">
                        {post.body}
                      </p>
                      <p className="text-xs tabular-nums text-on-surface-muted/90">
                        <time dateTime={post.created_at}>
                          {formatPostDate(post.created_at)}
                        </time>
                      </p>
                    </div>
                  </Link>
                </article>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  return (
    <div className="space-y-10">
      {body}
      <NewsRandomLine />
    </div>
  )
}
