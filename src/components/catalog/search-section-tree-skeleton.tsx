import { Skeleton } from "@/components/ui/skeleton";

/** Заглушка карточки разделов поиска. */
export function SearchSectionTreeSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-1 rounded-2xl bg-card p-4">
      {Array.from({ length: 5 }, (_, index) => (
        <Skeleton key={index} className="h-10 w-full rounded-lg" />
      ))}
    </div>
  );
}
