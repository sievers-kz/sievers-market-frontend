import { ChevronRight } from "lucide-react";
import Link from "next/link";

/** Крошки страницы «Каталог»: Главная / Каталог. */
export function CatalogIndexBreadcrumbs() {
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
          <span aria-current="page" className="text-foreground">
            Каталог
          </span>
        </li>
      </ol>
    </nav>
  );
}
