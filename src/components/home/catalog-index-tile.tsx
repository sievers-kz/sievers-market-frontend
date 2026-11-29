import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { CATALOG_INDEX_HREF } from "@/components/layout/catalog-menu-tree";
import { cn } from "@/lib/utils";

import { HOME_TILE_CLASS } from "./home-tile-class";

/** Последняя карточка блока «Категории техники»: ссылка на общую страницу каталога. */
export function CatalogIndexTile() {
  return (
    <Link
      href={CATALOG_INDEX_HREF}
      className={cn(HOME_TILE_CLASS, "justify-center gap-2 bg-primary text-primary-foreground")}
    >
      {/* Стрелка склеена с последним словом: при переносе на телефоне не уходит на строку одна. */}
      <span className="text-base font-semibold">
        Весь{" "}
        <span className="whitespace-nowrap">
          каталог
          <ArrowRight aria-hidden className="ml-2 inline size-4 align-[-2px]" />
        </span>
      </span>
      <span className="text-sm">Все категории и подкатегории</span>
    </Link>
  );
}
