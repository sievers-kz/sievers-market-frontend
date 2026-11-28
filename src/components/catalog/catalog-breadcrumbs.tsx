import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { CATALOG_INDEX_HREF } from "@/components/layout/catalog-menu-tree";

interface CatalogBreadcrumbsProps {
  rubricName: string;
  categoryName: string;
}

/** Главная / Каталог / рубрика / категория. Рубрика — текст: своей страницы у неё нет. */
export function CatalogBreadcrumbs({
  rubricName,
  categoryName,
}: CatalogBreadcrumbsProps) {
  return (
    <nav aria-label="Хлебные крошки">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        <li>
          <Link href="/" className="hover:text-primary">
            Главная
          </Link>
        </li>
        <li className="flex items-center gap-1">
          <ChevronRight className="size-4" aria-hidden />
          <Link href={CATALOG_INDEX_HREF} className="hover:text-primary">
            Каталог
          </Link>
        </li>
        <li className="flex items-center gap-1">
          <ChevronRight className="size-4" aria-hidden />
          <span>{rubricName}</span>
        </li>
        <li className="flex items-center gap-1">
          <ChevronRight className="size-4" aria-hidden />
          <span aria-current="page" className="text-foreground">
            {categoryName}
          </span>
        </li>
      </ol>
    </nav>
  );
}
