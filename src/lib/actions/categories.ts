"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireSession() {
  const session = await auth();
  if (!session?.user?.email) throw new Error("未登入");
  return session;
}

async function ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
  let candidate = slugify(base);
  if (!candidate) candidate = "category";
  let n = 0;
  for (;;) {
    const test = n === 0 ? candidate : `${candidate}-${n}`;
    const found = await prisma.category.findFirst({
      where: excludeId ? { slug: test, NOT: { id: excludeId } } : { slug: test },
      select: { id: true },
    });
    if (!found) return test;
    n += 1;
  }
}

function parseSortOrder(raw: FormDataEntryValue | null): number {
  const n = Number.parseInt(String(raw ?? "0"), 10);
  return Number.isFinite(n) ? n : 0;
}

export async function createCategory(formData: FormData) {
  await requireSession();
  const name = String(formData.get("name") ?? "").trim();
  const slugRaw = String(formData.get("slug") ?? "").trim();
  const sortOrder = parseSortOrder(formData.get("sortOrder"));

  if (!name) throw new Error("請填寫分類名稱");

  const slug = await ensureUniqueSlug(slugRaw || slugify(name));

  await prisma.category.create({
    data: { name, slug, sortOrder },
  });

  revalidatePath("/");
  revalidatePath("/recipes");
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function updateCategory(categoryId: string, formData: FormData) {
  await requireSession();
  const name = String(formData.get("name") ?? "").trim();
  const slugRaw = String(formData.get("slug") ?? "").trim();
  const sortOrder = parseSortOrder(formData.get("sortOrder"));

  if (!name) throw new Error("請填寫分類名稱");

  const existing = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!existing) throw new Error("找不到分類");

  const slug = await ensureUniqueSlug(slugRaw || slugify(name), categoryId);

  await prisma.category.update({
    where: { id: categoryId },
    data: { name, slug, sortOrder },
  });

  revalidatePath("/");
  revalidatePath("/recipes");
  revalidatePath(`/recipes/category/${existing.slug}`);
  revalidatePath(`/recipes/category/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function deleteCategory(categoryId: string) {
  await requireSession();

  const existing = await prisma.category.findUnique({
    where: { id: categoryId },
    include: { _count: { select: { recipes: true } } },
  });
  if (!existing) return;

  if (existing._count.recipes > 0) {
    throw new Error(
      `此分類下還有 ${existing._count.recipes} 道食譜，請先到食譜編輯變更分類或刪除食譜後，再刪除此分類。`,
    );
  }

  await prisma.category.delete({ where: { id: categoryId } });

  revalidatePath("/");
  revalidatePath("/recipes");
  revalidatePath(`/recipes/category/${existing.slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}
