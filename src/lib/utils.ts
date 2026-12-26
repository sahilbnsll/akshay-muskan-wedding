/** Joins class names. The name and place shadcn/ui components expect. */
export const cn = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");
