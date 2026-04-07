import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { DeleteCategoryButton } from "@/components/DeleteCategoryButton";
import { accentForSlug } from "@/lib/category-style";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { recipes: true } } },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-zinc-900">分類管理</h2>
        <Link
          href="/admin/categories/new"
          className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          新增分類
        </Link>
      </div>

      {categories.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 py-14 text-center text-sm text-zinc-500">
          尚無分類。請新增分類，或執行 <code className="rounded bg-zinc-100 px-1">npx prisma db seed</code>
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
          {categories.map((c) => {
            const a = accentForSlug(c.slug);
            return (
              <li
                key={c.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${a.chip}`}>
                      排序 {c.sortOrder}
                    </span>
                    <span className="font-medium text-zinc-900">{c.name}</span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-zinc-500">/recipes/category/{c.slug}</p>
                  <p className="mt-1 text-xs text-zinc-400">{c._count.recipes} 道食譜</p>
                </div>
                <div className="flex shrink-0 items-center gap-4 sm:pl-4">
                  <Link
                    href={`/recipes/category/${c.slug}`}
                    className="text-sm font-medium text-zinc-500 hover:text-zinc-800"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    預覽
                  </Link>
                  <Link
                    href={`/admin/categories/${c.id}/edit`}
                    className="text-sm font-medium text-zinc-700 hover:text-zinc-900"
                  >
                    編輯
                  </Link>
                  <DeleteCategoryButton categoryId={c.id} name={c.name} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
