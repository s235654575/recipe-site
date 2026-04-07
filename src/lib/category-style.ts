export const categoryAccent: Record<string, { bg: string; ring: string; chip: string }> = {
  main: {
    bg: "from-amber-50 to-orange-50",
    ring: "ring-amber-200/80",
    chip: "bg-amber-100 text-amber-900",
  },
  soup: {
    bg: "from-sky-50 to-cyan-50",
    ring: "ring-sky-200/80",
    chip: "bg-sky-100 text-sky-900",
  },
  dessert: {
    bg: "from-fuchsia-50 to-pink-50",
    ring: "ring-fuchsia-200/80",
    chip: "bg-fuchsia-100 text-fuchsia-900",
  },
  snack: {
    bg: "from-lime-50 to-emerald-50",
    ring: "ring-lime-200/80",
    chip: "bg-lime-100 text-lime-900",
  },
  drink: {
    bg: "from-violet-50 to-indigo-50",
    ring: "ring-violet-200/80",
    chip: "bg-violet-100 text-violet-900",
  },
};

export function accentForSlug(slug: string) {
  return (
    categoryAccent[slug] ?? {
      bg: "from-zinc-50 to-neutral-100",
      ring: "ring-zinc-200/80",
      chip: "bg-zinc-100 text-zinc-800",
    }
  );
}
