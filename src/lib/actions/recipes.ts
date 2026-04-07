"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireSession() {
  const session = await auth();
  if (!session?.user?.email) {
    throw new Error("未登入");
  }
  return session;
}

function publicPathFromStored(stored: string | null): string | null {
  if (!stored) return null;
  if (stored.startsWith("/uploads/")) return path.join(process.cwd(), "public", stored);
  return null;
}

async function removeStoredFile(stored: string | null) {
  const fsPath = publicPathFromStored(stored);
  if (!fsPath) return;
  try {
    await unlink(fsPath);
  } catch {
    /* ignore missing */
  }
}

async function saveImage(file: File | null | undefined): Promise<string | null> {
  if (!file || typeof file === "string" || file.size === 0) return null;
  const original = file.name || "image";
  const ext = path.extname(original).toLowerCase() || ".jpg";
  const safeExt = /^\.(jpe?g|png|gif|webp)$/i.test(ext) ? ext : ".jpg";
  const name = `${randomUUID()}${safeExt}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const buf = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, name), buf);
  return `/uploads/${name}`;
}

export async function createRecipe(formData: FormData) {
  await requireSession();
  const name = String(formData.get("name") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const cover = formData.get("cover");
  const descriptions = formData
    .getAll("stepDescription")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (!name) throw new Error("請填寫食譜名稱");
  if (!categoryId) throw new Error("請選擇分類");
  if (descriptions.length === 0) throw new Error("請至少新增一個步驟");

  const coverImage = await saveImage(cover instanceof File ? cover : null);

  const stepRows: { order: number; description: string; image: string | null }[] = [];
  for (let i = 0; i < descriptions.length; i++) {
    const img = formData.get(`stepImage_${i}`);
    const image = await saveImage(img instanceof File ? img : null);
    stepRows.push({ order: i, description: descriptions[i], image });
  }

  await prisma.recipe.create({
    data: {
      name,
      categoryId,
      coverImage,
      steps: { create: stepRows },
    },
  });

  revalidatePath("/");
  revalidatePath("/recipes");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function updateRecipe(recipeId: string, formData: FormData) {
  await requireSession();
  const name = String(formData.get("name") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const cover = formData.get("cover");
  const descriptions = formData
    .getAll("stepDescription")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (!name) throw new Error("請填寫食譜名稱");
  if (!categoryId) throw new Error("請選擇分類");
  if (descriptions.length === 0) throw new Error("請至少新增一個步驟");

  const existing = await prisma.recipe.findUnique({
    where: { id: recipeId },
    include: { steps: true },
  });
  if (!existing) throw new Error("找不到食譜");

  let coverImage = existing.coverImage;
  const newCover = cover instanceof File && cover.size > 0 ? await saveImage(cover) : null;
  if (newCover) {
    await removeStoredFile(existing.coverImage);
    coverImage = newCover;
  }

  const stepRows: { order: number; description: string; image: string | null }[] = [];
  for (let i = 0; i < descriptions.length; i++) {
    const img = formData.get(`stepImage_${i}`);
    let image: string | null = null;
    if (img instanceof File && img.size > 0) {
      image = await saveImage(img);
    } else {
      const keep = formData.get(`stepImageKeep_${i}`);
      image = typeof keep === "string" && keep ? keep : null;
    }
    stepRows.push({ order: i, description: descriptions[i], image });
  }

  for (const s of existing.steps) {
    const stillUsed = stepRows.some((r) => r.image === s.image);
    if (!stillUsed && s.image) await removeStoredFile(s.image);
  }

  await prisma.$transaction([
    prisma.recipeStep.deleteMany({ where: { recipeId } }),
    prisma.recipe.update({
      where: { id: recipeId },
      data: {
        name,
        categoryId,
        coverImage,
        steps: { create: stepRows },
      },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/recipes");
  revalidatePath(`/recipes/${recipeId}`);
  revalidatePath("/admin");
  redirect("/admin");
}

export async function deleteRecipe(recipeId: string) {
  await requireSession();
  const existing = await prisma.recipe.findUnique({
    where: { id: recipeId },
    include: { steps: true },
  });
  if (!existing) return;

  await removeStoredFile(existing.coverImage);
  for (const s of existing.steps) {
    await removeStoredFile(s.image);
  }
  await prisma.recipe.delete({ where: { id: recipeId } });

  revalidatePath("/");
  revalidatePath("/recipes");
  revalidatePath("/admin");
  redirect("/admin");
}
