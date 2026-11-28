import Link from "next/link";

import {
  catalogCategoryHref,
  catalogSubcategoryHref,
  type CatalogMenuCategory,
} from "@/components/layout/catalog-menu-tree";

const LINK_FOCUS_CLASS =
  "rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

interface CatalogIndexColumnsProps {
  categories: readonly CatalogMenuCategory[];
  /** `h3`, если над группой есть `h2` с названием рубрики; иначе категории — `h2`. */
  headingLevel: "h2" | "h3";
}

/**
 * Категории рубрики колонками (с `md`): порядок API сверху вниз (CSS `columns`), блок категории
 * не разрывается. Под названием все подкатегории, без лимита.
 */
export function CatalogIndexColumns({ categories, headingLevel: Heading }: CatalogIndexColumnsProps) {
  return (
    // pb-8 у блоков даёт расстояние между ними внутри колонки; -mb-8 убирает его после последнего.
    <div className="-mb-8 columns-2 gap-8 lg:columns-4">
      {categories.map((category) => (
        <div key={category.id} className="break-inside-avoid pb-8">
          <Heading className="text-base font-semibold">
            <Link
              href={catalogCategoryHref(category.id)}
              className={`${LINK_FOCUS_CLASS} transition-colors hover:text-primary`}
            >
              {category.name}
            </Link>
          </Heading>
          {category.subcategories.length > 0 && (
            <ul className="mt-2 flex flex-col gap-2">
              {category.subcategories.map((subcategory) => (
                <li key={subcategory.id}>
                  <Link
                    href={catalogSubcategoryHref(category.id, subcategory.id)}
                    className={`${LINK_FOCUS_CLASS} text-sm text-muted-foreground transition-colors hover:text-primary`}
                  >
                    {subcategory.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
