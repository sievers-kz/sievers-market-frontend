import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

/** Число подкатегорий-заглушек в колонках: разная длина, чтобы колонки не выглядели таблицей. */
const COLUMN_LINES = [3, 5, 4, 6] as const;
const MOBILE_ROWS = 6;

export default function CatalogIndexLoading() {
  return (
    <main className="flex-1 bg-muted py-8" aria-busy="true">
      <Container className="flex flex-col gap-6">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-8 w-32 lg:h-9" />

        <div className="rounded-2xl bg-card p-4 md:p-8">
          <div className="hidden grid-cols-2 gap-8 md:grid lg:grid-cols-4">
            {COLUMN_LINES.map((lines, column) => (
              <div key={column} className={column >= 2 ? "hidden flex-col gap-2 lg:flex" : "flex flex-col gap-2"}>
                <Skeleton className="h-6 w-3/4" />
                {Array.from({ length: lines }, (_, line) => (
                  <Skeleton key={line} className="h-5 w-1/2" />
                ))}
              </div>
            ))}
          </div>

          <div className="flex flex-col md:hidden">
            {Array.from({ length: MOBILE_ROWS }, (_, row) => (
              <div key={row} className="flex min-h-14 items-center border-b border-border last:border-b-0">
                <Skeleton className="h-6 w-2/3" />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </main>
  );
}
