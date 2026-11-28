import Link from "next/link";

import {
  catalogCategoryHref,
  catalogSubcategoryHref,
  type CatalogMenuCategory,
} from "@/components/layout/catalog-menu-tree";

const LINK_FOCUS_CLASS =
  "rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

interface CatalogIndexGridProps {
  categories: readonly CatalogMenuCategory[];
  /** `h3`, если над группой есть `h2` с названием рубрики; иначе категории — `h2`. */
  headingLevel: "h2" | "h3";
}

/**
 * Категории рубрики сеткой (с `md`): порядок API слева направо по рядам, высота блока по содержимому.
 * Под названием все подкатегории, без лимита.
 */
export function CatalogIndexGrid({ categories, headingLevel: Heading }: CatalogIndexGridProps) {
  return (
    <div className="grid grid-cols-2 items-start gap-x-6 gap-y-10 lg:grid-cols-4 xl:grid-cols-5">
      {categories.map((category) => (
        <div key={category.id} className="min-w-0">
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
