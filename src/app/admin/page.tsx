import Image from "next/image";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { DeleteRecipeButton } from "@/components/DeleteRecipeButton";
import { accentForSlug } from "@/lib/category-style";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const recipes = await prisma.recipe.findMany({
    orderBy: { updatedAt: "desc" },
    include: { category: true },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-zinc-900">食譜列表</h2>
        <Link
          href="/admin/recipes/new"
          className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          新增食譜
        </Link>
      </div>

      {recipes.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 py-14 text-center text-sm text-zinc-500">
          尚無食譜，點選「新增食譜」開始上稿。
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
          {recipes.map((r) => {
            const a = accentForSlug(r.category.slug);
            return (
              <li
                key={r.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 gap-4">
                  <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                    {r.coverImage ? (
                      <Image
                        src={r.coverImage}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="112px"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                        無圖
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${a.chip}`}>
                      {r.category.name}
                    </span>
                    <p className="mt-1 font-medium text-zinc-900">{r.name}</p>
                    <p className="text-xs text-zinc-400">
                      更新 {r.updatedAt.toLocaleString("zh-TW")}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-4 sm:pl-4">
                  <Link
                    href={`/admin/recipes/${r.id}/edit`}
                    className="text-sm font-medium text-zinc-700 hover:text-zinc-900"
                  >
                    編輯
                  </Link>
                  <DeleteRecipeButton recipeId={r.id} name={r.name} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
