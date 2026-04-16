import { useCallback, useEffect, useId, useState } from 'react'

type Rss2JsonItem = { title?: string }
type Rss2JsonResponse = {
  status?: string
  items?: Rss2JsonItem[]
}

/** 외부 RSS가 막힐 때 쓰는 보조 헤드라인(데모용). */
const FALLBACK_HEADLINES = [
  '기후 대응·에너지 전환 논의가 이어지고 있습니다.',
  '글로벌 반도체 공급망 재편이 주목받고 있습니다.',
  '주요국 중앙은행의 금리 동향이 시장에 영향을 주고 있습니다.',
  'AI·디지털 규제와 산업 정책이 동시에 논의되고 있습니다.',
  '도시 재생·주거 안정 대책이 지역마다 발표되고 있습니다.',
  '국제 외교 일정에 따라 지정학 리스크가 오가고 있습니다.',
  '문화·스포츠 행사가 일상으로 돌아오며 지역 경제에 기여하고 있습니다.',
]

const RSS_FEEDS = [
  'https://feeds.bbci.co.uk/korean/rss.xml',
  'https://www.hani.co.kr/rss/',
]

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!
}

function cleanTitle(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/\s*[-–—|]\s*BBC.*$/i, '')
    .replace(/\s*[-–—|]\s*한겨레.*$/i, '')
    .trim()
}

async function fetchHeadlinesFromRss(): Promise<string[]> {
  for (const feed of RSS_FEEDS) {
    const api =
      'https://api.rss2json.com/v1/api.json?rss_url=' +
      encodeURIComponent(feed)
    try {
      const res = await fetch(api)
      if (!res.ok) continue
      const data = (await res.json()) as Rss2JsonResponse
      if (data.status !== 'ok' || !data.items?.length) continue
      const titles = data.items
        .map((i) => (i.title ? cleanTitle(i.title) : ''))
        .filter((t) => t.length > 0)
      if (titles.length) return titles
    } catch {
      continue
    }
  }
  return []
}

type NewsRandomLineProps = {
  className?: string
}

export function NewsRandomLine({ className = '' }: NewsRandomLineProps) {
  const regionId = useId()
  const [pool, setPool] = useState<string[] | null>(null)
  const [line, setLine] = useState<string | null>(null)
  const [fromFeed, setFromFeed] = useState(false)

  const roll = useCallback((titles: string[]) => {
    if (!titles.length) return
    setLine(pickRandom(titles))
  }, [])

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      const live = await fetchHeadlinesFromRss()
      if (cancelled) return

      if (live.length) {
        setPool(live)
        setFromFeed(true)
        roll(live)
      } else {
        setPool(FALLBACK_HEADLINES)
        setFromFeed(false)
        roll(FALLBACK_HEADLINES)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [roll])

  const onShuffle = () => {
    if (pool?.length) roll(pool)
  }

  return (
    <section
      className={`rounded-2xl bg-surface-low/80 px-5 py-5 shadow-editorial sm:px-6 ${className}`}
      aria-labelledby={regionId}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <p
            id={regionId}
            className="font-piclog-display text-pretty text-sm font-bold tracking-tight text-primary"
          >
            최근 뉴스 한 줄
          </p>
          {pool === null ? (
            <p
              className="text-sm text-on-surface-muted"
              role="status"
              aria-live="polite"
            >
              불러오는 중…
            </p>
          ) : line ? (
            <p
              className="text-pretty text-sm font-medium leading-relaxed text-on-surface"
              role="status"
              aria-live="polite"
            >
              {line}
            </p>
          ) : (
            <p className="text-sm text-on-surface-muted">
              표시할 뉴스가 없습니다.
            </p>
          )}
          {pool !== null ? (
            <p className="text-xs text-on-surface-muted">
              {fromFeed
                ? 'RSS로 가져온 헤드라인을 무작위로 보여 줍니다.'
                : '연결이 어려울 때는 예시 문구를 보여 줍니다.'}
            </p>
          ) : null}
        </div>
        {pool !== null && pool.length > 1 ? (
          <button
            type="button"
            onClick={onShuffle}
            className="inline-flex shrink-0 touch-manipulation items-center justify-center self-start rounded-xl border border-surface-low bg-card px-4 py-2 text-xs font-semibold text-primary transition-[background-color,border-color] duration-200 ease-out hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            다른 줄 보기
          </button>
        ) : null}
      </div>
    </section>
  )
}
