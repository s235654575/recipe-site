import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { accentForSlug } from "@/lib/category-style";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export default async function CategoryRecipesPage({ params }: Props) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      recipes: { orderBy: { updatedAt: "desc" } },
    },
  });

  if (!category) notFound();

  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  const a = accentForSlug(category.slug);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-zinc-500">
        <Link href="/" className="hover:text-zinc-800">
          首頁
        </Link>
        <span className="mx-2">/</span>
        <Link href="/recipes" className="hover:text-zinc-800">
          食譜
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-800">{category.name}</span>
      </nav>

      <header className={`mt-6 rounded-3xl bg-gradient-to-br ${a.bg} px-6 py-10 ring-1 ${a.ring}`}>
        <h1 className="text-2xl font-bold text-zinc-900">{category.name}</h1>
        <p className="mt-2 text-sm text-zinc-600">此分類共 {category.recipes.length} 道食譜</p>
      </header>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link
          href="/recipes"
          className="rounded-full bg-white px-3 py-1 text-xs font-medium text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50"
        >
          全部
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/recipes/category/${c.slug}`}
            className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ring-zinc-200 ${
              c.slug === slug ? "bg-zinc-900 text-white ring-zinc-900" : `${accentForSlug(c.slug).chip} hover:opacity-90`
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {category.recipes.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-zinc-200 bg-white py-16 text-center text-sm text-zinc-500">
          此分類尚無食譜。
        </p>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {category.recipes.map((r) => (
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
                    {category.name}
                  </span>
                  <h2 className="mt-2 font-semibold text-zinc-900">{r.name}</h2>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
