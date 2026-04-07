"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { Category, Recipe, RecipeStep } from "@prisma/client";

type RecipeWithRelations = Recipe & {
  steps: RecipeStep[];
};

export type RecipeDraftPrefill = {
  name: string;
  categoryId: string;
  steps: string[];
  confidence?: number;
};

type Props = {
  categories: Category[];
  action: (formData: FormData) => Promise<void>;
  recipe?: RecipeWithRelations;
  submitLabel: string;
  prefill?: RecipeDraftPrefill | null;
};

type StepRow = { key: string; description: string; existingImage: string | null };

function newStepKey() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `s-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function RecipeForm({ categories, action, recipe, submitLabel, prefill }: Props) {
  const initialSteps: StepRow[] = useMemo(() => {
    return recipe?.steps?.length
      ? [...recipe.steps]
          .sort((a, b) => a.order - b.order)
          .map((s) => ({
            key: s.id,
            description: s.description,
            existingImage: s.image,
          }))
      : [{ key: newStepKey(), description: "", existingImage: null }];
  }, [recipe]);

  const [name, setName] = useState(recipe?.name ?? "");
  const [categoryId, setCategoryId] = useState(recipe?.categoryId ?? "");
  const [steps, setSteps] = useState<StepRow[]>(initialSteps);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!prefill) return;
    setName(prefill.name ?? "");
    setCategoryId(prefill.categoryId ?? "");
    setSteps(
      (prefill.steps?.length ? prefill.steps : [""])
        .map((d) => d.trim())
        .filter((d) => d.length > 0)
        .slice(0, 30)
        .map((description) => ({ key: newStepKey(), description, existingImage: null })),
    );
  }, [prefill]);

  function addStep() {
    setSteps((s) => [...s, { key: newStepKey(), description: "", existingImage: null }]);
  }

  function removeStep(index: number) {
    setSteps((s) => (s.length <= 1 ? s : s.filter((_, i) => i !== index)));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const form = e.currentTarget;
    const fd = new FormData(form);
    try {
      await action(fd);
    } catch (err) {
      if (
        typeof err === "object" &&
        err !== null &&
        "digest" in err &&
        typeof (err as { digest?: string }).digest === "string" &&
        (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
      ) {
        throw err;
      }
      setError(err instanceof Error ? err.message : "儲存失敗");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid gap-2">
        <label htmlFor="name" className="text-sm font-medium text-zinc-700">
          食譜名稱
        </label>
        <input
          id="name"
          name="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-zinc-900 outline-none ring-zinc-300 focus:ring-2"
          placeholder="例如：番茄炒蛋"
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor="categoryId" className="text-sm font-medium text-zinc-700">
          分類
        </label>
        <select
          id="categoryId"
          name="categoryId"
          required
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-zinc-900 outline-none ring-zinc-300 focus:ring-2"
        >
          <option value="">請選擇</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-2">
        <span className="text-sm font-medium text-zinc-700">
          封面照片 {recipe ? "（留空則保留原圖）" : ""}
        </span>
        {recipe?.coverImage && (
          <div className="relative h-40 w-full max-w-md overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
            <Image
              src={recipe.coverImage}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 28rem"
            />
          </div>
        )}
        <input
          name="cover"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="text-sm text-zinc-600 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-zinc-700">步驟</span>
          <button
            type="button"
            onClick={addStep}
            className="text-sm font-medium text-zinc-700 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-900"
          >
            新增步驟
          </button>
        </div>

        <ol className="space-y-6">
          {steps.map((row, i) => (
            <li
              key={row.key}
              className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  步驟 {i + 1}
                </span>
                {steps.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeStep(i)}
                    className="text-xs text-red-600 hover:text-red-800"
                  >
                    移除此步驟
                  </button>
                )}
              </div>
              <textarea
                name="stepDescription"
                required
                rows={3}
                value={row.description}
                onChange={(e) => {
                  const v = e.target.value;
                  setSteps((s) => s.map((it, idx) => (idx === i ? { ...it, description: v } : it)));
                }}
                className="mb-3 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none ring-zinc-300 focus:ring-2"
                placeholder="描述這一步要做什麼…"
              />
              {row.existingImage && (
                <>
                  <input type="hidden" name={`stepImageKeep_${i}`} value={row.existingImage} />
                  <div className="relative mb-2 h-32 w-full max-w-sm overflow-hidden rounded-lg border border-zinc-200">
                    <Image
                      src={row.existingImage}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="320px"
                    />
                  </div>
                  <p className="mb-2 text-xs text-zinc-500">上傳新圖可取代此圖</p>
                </>
              )}
              <input
                name={`stepImage_${i}`}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="text-xs text-zinc-600 file:mr-2 file:rounded file:border-0 file:bg-white file:px-2 file:py-1 file:text-xs file:font-medium file:text-zinc-800 file:ring-1 file:ring-zinc-200"
              />
            </li>
          ))}
        </ol>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
      >
        {pending ? "儲存中…" : submitLabel}
      </button>
    </form>
  );
}
