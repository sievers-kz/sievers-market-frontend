import type { CatalogMenuTree } from "@/components/layout/catalog-menu-tree";

import { CatalogIndexAccordion } from "./catalog-index-accordion";
import { CatalogIndexGrid } from "./catalog-index-grid";

interface CatalogIndexViewProps {
  /** Рубрики, в которых есть категории; `null` — дерево не загрузилось. */
  rubrics: CatalogMenuTree | null;
}

/**
 * Белый блок страницы «Каталог»: с `md` сетка категорий (своя у каждой рубрики), ниже аккордеон.
 * Одна рубрика — без её названия; несколько — `h2` над каждой группой.
 */
export function CatalogIndexView({ rubrics }: CatalogIndexViewProps) {
  return (
    <div className="rounded-2xl bg-card p-4 md:p-8">
      {rubrics === null ? (
        <p className="text-muted-foreground">Каталог временно недоступен</p>
      ) : rubrics.length === 0 ? (
        <p className="text-muted-foreground">Каталог пока пуст</p>
      ) : (
        <>
          <div className="hidden flex-col gap-8 md:flex">
            {rubrics.map((rubric) =>
              rubrics.length > 1 ? (
                <section key={rubric.id} className="flex flex-col gap-4">
                  <h2 className="text-lg font-semibold">{rubric.name}</h2>
                  <CatalogIndexGrid categories={rubric.categories} headingLevel="h3" />
                </section>
              ) : (
                <CatalogIndexGrid key={rubric.id} categories={rubric.categories} headingLevel="h2" />
              ),
            )}
          </div>
          <div className="md:hidden">
            <CatalogIndexAccordion rubrics={rubrics} showRubricNames={rubrics.length > 1} />
          </div>
        </>
      )}
    </div>
  );
}
