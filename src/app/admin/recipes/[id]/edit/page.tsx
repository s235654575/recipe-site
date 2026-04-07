import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { RecipeForm } from "@/components/RecipeForm";
import { updateRecipe } from "@/lib/actions/recipes";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditRecipePage({ params }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const { id } = await params;
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    include: { steps: true },
  });
  if (!recipe) notFound();

  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });

  async function boundUpdate(formData: FormData) {
    "use server";
    await updateRecipe(id, formData);
  }

  return (
    <div>
      <Link href="/admin" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
        ← 返回列表
      </Link>
      <h2 className="mt-6 text-lg font-semibold text-zinc-900">編輯食譜</h2>
      <div className="mt-8 max-w-2xl rounded-2xl border border-zinc-200 bg-zinc-50/50 p-6 sm:p-8">
        <RecipeForm
          categories={categories}
          action={boundUpdate}
          recipe={recipe}
          submitLabel="儲存變更"
        />
      </div>
    </div>
  );
}
