"use client";

import { useState } from "react";
import type { Category } from "@prisma/client";

type Props = {
  action: (formData: FormData) => Promise<void>;
  category?: Category;
  submitLabel: string;
};

export function CategoryForm({ action, category, submitLabel }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const fd = new FormData(e.currentTarget);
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
    <form onSubmit={handleSubmit} className="flex max-w-lg flex-col gap-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid gap-2">
        <label htmlFor="name" className="text-sm font-medium text-zinc-700">
          分類名稱
        </label>
        <input
          id="name"
          name="name"
          required
          defaultValue={category?.name}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-zinc-900 outline-none ring-zinc-300 focus:ring-2"
          placeholder="例如：素食"
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor="slug" className="text-sm font-medium text-zinc-700">
          網址代號（slug）
        </label>
        <input
          id="slug"
          name="slug"
          defaultValue={category?.slug}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-sm text-zinc-900 outline-none ring-zinc-300 focus:ring-2"
          placeholder="留空則依名稱自動產生，如 vegetarian"
        />
        <p className="text-xs text-zinc-500">
          僅限小寫英數與連字，用於網址 <code className="rounded bg-zinc-100 px-1">/recipes/category/...</code>
          。變更後舊連結會失效。
        </p>
      </div>

      <div className="grid gap-2">
        <label htmlFor="sortOrder" className="text-sm font-medium text-zinc-700">
          排序（數字越小越靠前）
        </label>
        <input
          id="sortOrder"
          name="sortOrder"
          type="number"
          defaultValue={category?.sortOrder ?? 0}
          className="w-32 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-zinc-900 outline-none ring-zinc-300 focus:ring-2"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 w-fit items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
      >
        {pending ? "儲存中…" : submitLabel}
      </button>
    </form>
  );
}
