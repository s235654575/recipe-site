"use client";

import { useState } from "react";
import { deleteCategory } from "@/lib/actions/categories";

export function DeleteCategoryButton({
  categoryId,
  name,
}: {
  categoryId: string;
  name: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <form
        action={async () => {
          if (!confirm(`確定刪除分類「${name}」？分類內若有食譜將無法刪除。`)) return;
          setError(null);
          setPending(true);
          try {
            await deleteCategory(categoryId);
          } catch (e) {
            if (
              typeof e === "object" &&
              e !== null &&
              "digest" in e &&
              typeof (e as { digest?: string }).digest === "string" &&
              (e as { digest: string }).digest.startsWith("NEXT_REDIRECT")
            ) {
              throw e;
            }
            setPending(false);
            setError(e instanceof Error ? e.message : "刪除失敗");
          }
        }}
      >
        <button
          type="submit"
          disabled={pending}
          className="text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
        >
          {pending ? "刪除中…" : "刪除"}
        </button>
      </form>
      {error && <p className="max-w-xs text-right text-xs text-red-600">{error}</p>}
    </div>
  );
}
