"use client";

import { useMemo, useState } from "react";
import type { Category } from "@prisma/client";
import { generateRecipeDraft, type AiRecipeDraft } from "@/lib/actions/ai-recipe-draft";

type Props = {
  categories: Pick<Category, "id" | "name" | "slug">[];
  onApply: (draft: {
    name: string;
    categoryId: string;
    steps: string[];
    confidence?: number;
  }) => void;
  mode?: "new" | "edit";
};

export function AiRecipeDraft({ categories, onApply, mode = "new" }: Props) {
  const [photo, setPhoto] = useState<File | null>(null);
  const [hint, setHint] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastDraft, setLastDraft] = useState<AiRecipeDraft | null>(null);

  const slugToId = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of categories) m.set(c.slug, c.id);
    return m;
  }, [categories]);

  async function run() {
    setError(null);
    setLastDraft(null);
    if (!photo) {
      setError("請選擇一張照片");
      return;
    }
    setPending(true);
    try {
      const fd = new FormData();
      fd.set("photo", photo);
      if (hint.trim()) fd.set("hint", hint.trim());

      const draft = await generateRecipeDraft(fd);
      setLastDraft(draft);

      const categoryId = slugToId.get(draft.categorySlug) ?? categories[0]?.id ?? "";
      onApply({
        name: draft.name,
        categoryId,
        steps: draft.steps,
        confidence: draft.confidence,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "AI 產生失敗");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-zinc-900">AI 從照片產生草稿</h3>
          <p className="mt-1 text-sm text-zinc-600">
            上傳一張料理照片，AI 會建議名稱、分類與步驟。你仍可在下方表單手動修改。
          </p>
          {mode === "edit" && (
            <p className="mt-2 text-xs text-zinc-500">
              提醒：套用草稿會覆蓋「名稱 / 分類 / 步驟文字」，不會自動新增封面或步驟圖片。
            </p>
          )}
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={run}
          className="mt-2 inline-flex h-10 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 sm:mt-0"
        >
          {pending ? "產生中…" : "產生草稿"}
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium text-zinc-700">料理照片</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
            className="text-sm text-zinc-600 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-zinc-800"
          />
          <p className="text-xs text-zinc-500">建議 5MB 以下（jpg/png/webp/gif）。</p>
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium text-zinc-700">補充（選填）</label>
          <input
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            placeholder="例如：少油、不要辣、想做成湯品…"
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none ring-zinc-300 focus:ring-2"
          />
          <p className="text-xs text-zinc-500">
            會一併提供給 AI，提高分類與步驟建議的準確度。
          </p>
        </div>
      </div>

      {(error || lastDraft) && (
        <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
          {error ? (
            <p className="text-sm text-red-700">{error}</p>
          ) : (
            <p className="text-sm text-zinc-700">
              已套用草稿
              {typeof lastDraft?.confidence === "number" ? (
                <span className="text-xs text-zinc-500">
                  {" "}
                  （信心 {Math.round(lastDraft.confidence * 100)}%）
                </span>
              ) : null}
              。
            </p>
          )}
        </div>
      )}
    </section>
  );
}

