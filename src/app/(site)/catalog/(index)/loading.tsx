import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

/** Подкатегории-заглушки в блоках категорий (10 блоков = два ряда на `xl`); длина разная, как в данных. */
const BLOCK_LINES = [3, 5, 7, 3, 7, 4, 5, 4, 3, 4] as const;
const MOBILE_ROWS = 6;

export default function CatalogIndexLoading() {
  return (
    <main className="flex-1 bg-muted py-8" aria-busy="true">
      <Container className="flex flex-col gap-6">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-8 w-32 lg:h-9" />

        <div className="rounded-2xl bg-card p-4 md:p-8">
          {/* Та же сетка, что у CatalogIndexGrid. */}
          <div className="hidden grid-cols-2 items-start gap-x-6 gap-y-10 md:grid lg:grid-cols-4 xl:grid-cols-5">
            {BLOCK_LINES.map((lines, block) => (
              <div key={block} className="flex min-w-0 flex-col gap-2">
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
