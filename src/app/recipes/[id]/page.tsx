import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { accentForSlug } from "@/lib/category-style";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function RecipeDetailPage({ params }: Props) {
  const { id } = await params;
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    include: {
      category: true,
      steps: { orderBy: { order: "asc" } },
    },
  });

  if (!recipe) notFound();

  const a = accentForSlug(recipe.category.slug);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-zinc-500">
        <Link href="/" className="hover:text-zinc-800">
          首頁
        </Link>
        <span className="mx-2">/</span>
        <Link href="/recipes" className="hover:text-zinc-800">
          食譜
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/recipes/category/${recipe.category.slug}`}
          className="hover:text-zinc-800"
        >
          {recipe.category.name}
        </Link>
      </nav>

      <article className="mt-6 overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
        <div className="relative aspect-[16/10] bg-zinc-100">
          {recipe.coverImage ? (
            <Image
              src={recipe.coverImage}
              alt=""
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 48rem"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-zinc-400">無封面</div>
          )}
        </div>
        <div className="p-6 sm:p-8">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${a.chip}`}>
            {recipe.category.name}
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900">{recipe.name}</h1>
          <p className="mt-2 text-xs text-zinc-400">
            更新於 {recipe.updatedAt.toLocaleDateString("zh-TW")}
          </p>
        </div>
      </article>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-zinc-900">料理步驟</h2>
        <ol className="mt-6 space-y-8">
          {recipe.steps.map((step, idx) => (
            <li key={step.id} className="flex gap-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-sm font-bold text-white">
                {idx + 1}
              </div>
              <div className="min-w-0 flex-1">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-800">
                  {step.description}
                </p>
                {step.image && (
                  <div className="relative mt-4 aspect-video max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                    <Image
                      src={step.image}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 32rem"
                    />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link
          href={`/recipes/category/${recipe.category.slug}`}
          className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
        >
          ← 回到「{recipe.category.name}」
        </Link>
        <Link href="/recipes" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
          所有食譜
        </Link>
      </div>
    </main>
  );
}
