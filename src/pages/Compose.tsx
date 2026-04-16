import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createPost, getErrorMessage } from '../lib/posts'

export function Compose() {
  const navigate = useNavigate()
  const titleId = useId()
  const bodyId = useId()
  const fileId = useId()
  const errId = useId()

  const titleRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const dirty =
    title.trim().length > 0 ||
    body.trim().length > 0 ||
    imageFile !== null

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty || submitting) return
      e.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty, submitting])

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(imageFile)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  const onPickFile = useCallback(
    (file: File | undefined) => {
      if (!file || !file.type.startsWith('image/')) {
        setImageFile(null)
        return
      }
      setImageFile(file)
    },
    [],
  )

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const t = title.trim()
    const b = body.trim()
    if (!t) {
      setError('제목을 입력하세요.')
      titleRef.current?.focus()
      return
    }
    if (!b) {
      setError('본문을 입력하세요.')
      bodyRef.current?.focus()
      return
    }

    setSubmitting(true)
    try {
      const post = await createPost({
        title: t,
        body: b,
        imageFile,
      })
      navigate(`/p/${post.id}`, { replace: true })
    } catch (e) {
      setError(getErrorMessage(e))
      setSubmitting(false)
    }
  }

  const onCancel = () => {
    if (!dirty || submitting) {
      navigate(-1)
      return
    }
    const ok = window.confirm('작성 중인 내용이 있습니다. 정말 나가시겠습니까?')
    if (ok) navigate(-1)
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-piclog-display text-pretty text-3xl font-extrabold tracking-tight text-on-surface">
          새 글 작성
        </h1>
        <p className="mt-2 text-on-surface-muted">
          이미지는 선택 사항입니다. 텍스트만으로도 올릴 수 있습니다.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-6 rounded-2xl bg-card px-5 py-6 shadow-editorial sm:px-8 sm:py-8"
        autoComplete="off"
      >
        <div
          id={errId}
          role="status"
          aria-live="polite"
          className="min-h-[1.25rem] text-sm font-medium text-[#a83836]"
        >
          {error ?? ''}
        </div>

        <div className="space-y-2">
          <label
            htmlFor={titleId}
            className="block text-sm font-semibold text-on-surface"
          >
            제목
          </label>
          <input
            ref={titleRef}
            id={titleId}
            name="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="오늘의 한 줄…"
            className="w-full min-w-0 rounded-xl border border-transparent bg-surface-low px-4 py-3 text-on-surface placeholder:text-on-surface-muted/75 transition-[box-shadow,background-color] duration-200 ease-out focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            maxLength={200}
            disabled={submitting}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor={bodyId}
            className="block text-sm font-semibold text-on-surface"
          >
            본문
          </label>
          <textarea
            ref={bodyRef}
            id={bodyId}
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="생각, 메모, 짧은 기록…"
            rows={10}
            className="w-full min-w-0 resize-y rounded-xl border border-transparent bg-surface-low px-4 py-3 text-on-surface placeholder:text-on-surface-muted/75 transition-[box-shadow,background-color] duration-200 ease-out focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            maxLength={20000}
            disabled={submitting}
          />
        </div>

        <div className="space-y-3">
          <label htmlFor={fileId} className="block text-sm font-semibold text-on-surface">
            이미지 첨부{' '}
            <span className="font-normal text-on-surface-muted">(선택)</span>
          </label>
          <input
            id={fileId}
            name="image"
            type="file"
            accept="image/*"
            aria-label="이미지 파일 선택"
            className="sr-only"
            disabled={submitting}
            onChange={(e) => onPickFile(e.target.files?.[0])}
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => document.getElementById(fileId)?.click()}
              disabled={submitting}
              className="inline-flex touch-manipulation items-center justify-center rounded-xl border border-surface-low bg-background px-4 py-2.5 text-sm font-semibold text-primary transition-[background-color,border-color] duration-200 ease-out hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
            >
              이미지 선택…
            </button>
            {imageFile ? (
              <button
                type="button"
                onClick={() => setImageFile(null)}
                disabled={submitting}
                aria-label="첨부 이미지 제거"
                className="inline-flex touch-manipulation items-center justify-center rounded-xl px-3 py-2 text-sm font-medium text-on-surface-muted underline-offset-4 transition-colors duration-200 ease-out hover:text-on-surface hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
              >
                이미지 제거
              </button>
            ) : null}
          </div>

          {previewUrl ? (
            <div className="overflow-hidden rounded-xl bg-surface-low">
              <img
                src={previewUrl}
                alt="첨부 이미지 미리보기"
                width={800}
                height={600}
                className="max-h-64 w-full object-contain"
              />
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="inline-flex touch-manipulation items-center justify-center rounded-xl border border-surface-low bg-background px-5 py-3 text-sm font-semibold text-on-surface transition-[background-color] duration-200 ease-out hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60 sm:order-1"
          >
            취소하기
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex touch-manipulation items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-editorial transition-[background-color,transform] duration-200 ease-out hover:bg-[#005e57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.99] disabled:opacity-70 sm:order-2"
          >
            {submitting ? '등록 중…' : '등록하기'}
          </button>
        </div>
      </form>

      <p className="text-center text-xs text-on-surface-muted">
        글은 Supabase에 저장됩니다.{' '}
        <Link
          to="/"
          className="font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          목록으로
        </Link>
      </p>
    </div>
  )
}
