import Link from "next/link";
import { createElement } from "react";

import { catalogCategoryHref } from "@/components/layout/catalog-menu-tree";
import { cn } from "@/lib/utils";

import { getCategoryIcon } from "./category-icons";
import { HOME_TILE_CLASS } from "./home-tile-class";

/** Карточка категории техники на главной: иконка в плашке и название, ссылка на объявления категории. */
export function CategoryTile({ id, name }: { id: string; name: string }) {
  return (
    <Link href={catalogCategoryHref(id)} className={cn(HOME_TILE_CLASS, "border border-border bg-background")}>
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {/* createElement: иконка выбирается из конфига, а не объявляется компонентом в рендере. */}
        {createElement(getCategoryIcon(name), { "aria-hidden": true, className: "size-6" })}
      </span>
      <span className="text-base font-semibold hyphens-auto [overflow-wrap:anywhere]">{name}</span>
    </Link>
  );
}
