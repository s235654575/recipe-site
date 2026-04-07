import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { createRecipe } from "@/lib/actions/recipes";
import { RecipeEditorWithAi } from "@/components/RecipeEditorWithAi";

export const dynamic = "force-dynamic";

export default async function NewRecipePage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  if (categories.length === 0) {
    return (
      <p className="text-sm text-zinc-600">
        尚無分類，請先執行 <code className="rounded bg-zinc-100 px-1">npx prisma db seed</code>
      </p>
    );
  }

  return (
    <div>
      <Link href="/admin" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
        ← 返回列表
      </Link>
      <h2 className="mt-6 text-lg font-semibold text-zinc-900">新增食譜</h2>
      <div className="mt-8">
        <RecipeEditorWithAi
          categories={categories}
          action={createRecipe}
          submitLabel="建立食譜"
          mode="new"
        />
      </div>
    </div>
  );
}
