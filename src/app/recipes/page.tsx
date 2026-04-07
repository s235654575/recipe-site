import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { accentForSlug } from "@/lib/category-style";

export const dynamic = "force-dynamic";

export default async function RecipesPage() {
  const [categories, recipes] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.recipe.findMany({
      orderBy: { updatedAt: "desc" },
      include: { category: true },
    }),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900">所有食譜</h1>
      <p className="mt-2 text-sm text-zinc-600">依更新時間排序，可從側邊分類快速篩選。</p>
 
      <div className="mt-8 flex flex-wrap gap-2">
        <Link
          href="/recipes"
          className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white"
        >
          全部
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/recipes/category/${c.slug}`}
            className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ring-zinc-200 hover:bg-zinc-100 ${accentForSlug(c.slug).chip}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {recipes.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-zinc-200 bg-white py-16 text-center text-sm text-zinc-500">
          尚無食譜。
        </p>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((r) => {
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
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${a.chip}`}>
                      {r.category.name}
                    </span>
                    <h2 className="mt-2 font-semibold text-zinc-900">{r.name}</h2>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
