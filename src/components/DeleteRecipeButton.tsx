"use client";

import { useState } from "react";
import { deleteRecipe } from "@/lib/actions/recipes";

export function DeleteRecipeButton({ recipeId, name }: { recipeId: string; name: string }) {
  const [pending, setPending] = useState(false);

  return (
    <form
      action={async () => {
        if (!confirm(`確定刪除「${name}」？此動作無法復原。`)) return;
        setPending(true);
        await deleteRecipe(recipeId);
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
  );
}
