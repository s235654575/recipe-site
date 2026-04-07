import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CategoryForm } from "@/components/CategoryForm";
import { updateCategory } from "@/lib/actions/categories";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditCategoryPage({ params }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const { id } = await params;
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) notFound();

  async function boundUpdate(formData: FormData) {
    "use server";
    await updateCategory(id, formData);
  }

  return (
    <div>
      <Link
        href="/admin/categories"
        className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
      >
        ← 返回分類列表
      </Link>
      <h2 className="mt-6 text-lg font-semibold text-zinc-900">編輯分類</h2>
      <div className="mt-8 rounded-2xl border border-zinc-200 bg-zinc-50/50 p-6 sm:p-8">
        <CategoryForm
          category={category}
          action={boundUpdate}
          submitLabel="儲存變更"
        />
      </div>
    </div>
  );
}
