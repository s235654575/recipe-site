import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { CategoryForm } from "@/components/CategoryForm";
import { createCategory } from "@/lib/actions/categories";

export const dynamic = "force-dynamic";

export default async function NewCategoryPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  return (
    <div>
      <Link
        href="/admin/categories"
        className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
      >
        ← 返回分類列表
      </Link>
      <h2 className="mt-6 text-lg font-semibold text-zinc-900">新增分類</h2>
      <div className="mt-8 rounded-2xl border border-zinc-200 bg-zinc-50/50 p-6 sm:p-8">
        <CategoryForm action={createCategory} submitLabel="建立分類" />
      </div>
    </div>
  );
}
