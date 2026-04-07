import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { accentForSlug } from "@/lib/category-style";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { recipes: true } },
    },
  });

  const latest = await prisma.recipe.findMany({
    take: 6,
    orderBy: { updatedAt: "desc" },
    include: { category: true },
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <section className="mb-14 rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 px-6 py-14 text-white shadow-xl sm:px-10">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-400">
          Recipe collection
        </p>
        <h1 className="mt-2 max-w-xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          依分類整理食譜，步驟與照片一目了然
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-300">
          從主食、湯品到甜點與飲品，點選分類即可瀏覽；每道料理都有清楚步驟說明。
        </p>
        <Link
          href="/recipes"
          className="mt-8 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
        >
          瀏覽所有食譜
        </Link>
      </section>

      <section className="mb-12">
        <h2 className="mb-6 text-lg font-semibold text-zinc-900">依類型瀏覽</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
            const a = accentForSlug(c.slug);
            return (
              <Link
                key={c.id}
                href={`/recipes/category/${c.slug}`}
                className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${a.bg} p-6 shadow-sm ring-1 ${a.ring} transition hover:shadow-md`}
              >
                <h3 className="text-xl font-semibold text-zinc-900">{c.name}</h3>
                <p className="mt-1 text-sm text-zinc-600">
                  {c._count.recipes} 道食譜
                </p>
                <span className="mt-4 inline-flex text-sm font-medium text-zinc-800 group-hover:underline">
                  查看分類 →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-lg font-semibold text-zinc-900">最新更新</h2>
          <Link href="/recipes" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
            全部列表
          </Link>
        </div>
        {latest.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-zinc-200 bg-white py-12 text-center text-sm text-zinc-500">
            尚無食譜，請至後台登入並上稿。
          </p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((r) => {
              const a = accentForSlug(r.category.slug);
              return (
                <li key={r.id}>
                  <Link
                    href={`/recipes/${r.id}`}
                    className="block overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md"
                  >
                    <div className="relative aspect-[4/3] bg-zinc-100">
                      {r.coverImage ? (
                        <Image
                          src={r.coverImage}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-zinc-400">
                          無封面
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${a.chip}`}
                      >
                        {r.category.name}
                      </span>
                      <h3 className="mt-2 font-semibold text-zinc-900">{r.name}</h3>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
