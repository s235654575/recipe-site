"use client";

import { useState } from "react";
import type { Category, Recipe, RecipeStep } from "@prisma/client";
import { AiRecipeDraft } from "@/components/AiRecipeDraft";
import { RecipeForm, type RecipeDraftPrefill } from "@/components/RecipeForm";

type RecipeWithRelations = Recipe & { steps: RecipeStep[] };

type Props = {
  categories: Pick<Category, "id" | "name" | "slug">[];
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
  recipe?: RecipeWithRelations;
  mode?: "new" | "edit";
};

export function RecipeEditorWithAi({
  categories,
  action,
  submitLabel,
  recipe,
  mode = "new",
}: Props) {
  const [prefill, setPrefill] = useState<RecipeDraftPrefill | null>(null);

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <AiRecipeDraft
        categories={categories}
        mode={mode}
        onApply={(d) => {
          setPrefill(d);
        }}
      />
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50/50 p-6 sm:p-8">
        <RecipeForm
          categories={categories as Category[]}
          action={action}
          recipe={recipe}
          prefill={prefill}
          submitLabel={submitLabel}
        />
      </div>
    </div>
  );
}

