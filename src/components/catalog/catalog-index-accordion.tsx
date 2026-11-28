"use client";

import Link from "next/link";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  catalogCategoryHref,
  catalogSubcategoryHref,
  type CatalogMenuTree,
} from "@/components/layout/catalog-menu-tree";

interface CatalogIndexAccordionProps {
  /** Рубрики, в которых есть категории. */
  rubrics: CatalogMenuTree;
  /** Несколько рубрик: над каждой группой `h2` с названием. */
  showRubricNames: boolean;
}

const ROW_LINK_CLASS =
  "flex min-h-12 items-center rounded-sm text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/**
 * Каталог ниже `md`: строка на категорию, открыта не больше одной (один `Accordion` на все рубрики),
 * по умолчанию первая. Категория без подкатегорий — обычная строка-ссылка.
 */
export function CatalogIndexAccordion({ rubrics, showRubricNames }: CatalogIndexAccordionProps) {
  const firstExpandable = rubrics
    .flatMap((rubric) => rubric.categories)
    .find((category) => category.subcategories.length > 0);

  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={firstExpandable?.id}
      className="flex flex-col gap-6"
    >
      {rubrics.map((rubric) => (
        <div key={rubric.id}>
          {showRubricNames && <h2 className="mb-2 text-lg font-semibold">{rubric.name}</h2>}
          <div>
            {rubric.categories.map((category) =>
              category.subcategories.length === 0 ? (
                <Link
                  key={category.id}
                  href={catalogCategoryHref(category.id)}
                  className="flex min-h-14 items-center border-b border-border py-2 text-base font-semibold last:border-b-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {category.name}
                </Link>
              ) : (
                <AccordionItem key={category.id} value={category.id}>
                  <AccordionTrigger className="min-h-14 items-center py-2 text-base font-semibold hover:no-underline [&>svg]:translate-y-0">
                    {category.name}
                  </AccordionTrigger>
                  <AccordionContent className="flex flex-col pb-2">
                    <Link
                      href={catalogCategoryHref(category.id)}
                      className={`${ROW_LINK_CLASS} font-semibold text-primary`}
                    >
                      Все объявления категории
                    </Link>
                    {category.subcategories.map((subcategory) => (
                      <Link
                        key={subcategory.id}
                        href={catalogSubcategoryHref(category.id, subcategory.id)}
                        className={`${ROW_LINK_CLASS} text-muted-foreground transition-colors hover:text-primary`}
                      >
                        {subcategory.name}
                      </Link>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ),
            )}
          </div>
        </div>
      ))}
    </Accordion>
  );
}
