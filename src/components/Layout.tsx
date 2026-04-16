import { Link } from 'react-router-dom'

type LayoutProps = {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className="pointer-events-none fixed left-4 top-4 z-[100] -translate-y-24 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary opacity-0 shadow-editorial transition-[transform,opacity] duration-200 ease-out focus-visible:pointer-events-auto focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        본문으로 건너뛰기
      </a>
      <header className="sticky top-0 z-50 border-b border-transparent bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <Link
              to="/"
              className="font-piclog-display text-lg font-bold tracking-tight text-primary transition-colors duration-200 ease-out hover:text-[#005e57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              translate="no"
            >
              PicLog
            </Link>
            <p className="mt-0.5 text-pretty text-sm text-on-surface-muted">
              글과 이미지를 가볍게 기록하는 공간
            </p>
          </div>
          <Link
            to="/compose"
            className="inline-flex shrink-0 touch-manipulation items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary shadow-editorial transition-[background-color,transform,box-shadow] duration-200 ease-out hover:bg-[#005e57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.98]"
          >
            글 작성하기
          </Link>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10 outline-none"
      >
        {children}
      </main>
      <footer className="border-t border-surface-low py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-xs text-on-surface-muted">
        <p translate="no">PicLog</p>
      </footer>
    </div>
  )
}
