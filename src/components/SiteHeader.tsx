import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-zinc-900"
        >
          食譜集
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-zinc-600">
          <Link href="/recipes" className="hover:text-zinc-900 transition-colors">
            所有食譜
          </Link>
          <Link
            href="/admin"
            className="rounded-full bg-zinc-900 px-3 py-1.5 text-white hover:bg-zinc-800 transition-colors"
          >
            後台
          </Link>
        </nav>
      </div>
    </header>
  );
}
