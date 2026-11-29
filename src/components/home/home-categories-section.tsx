import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { CATALOG_INDEX_HREF } from "@/components/layout/catalog-menu-tree";
import type { CategoryTree } from "@/lib/api/catalog";

import { CatalogIndexTile } from "./catalog-index-tile";
import { CategoryTile } from "./category-tile";
import { findRubricByName, HERO_CATALOG_RUBRIC } from "./home-rubrics";
import { HomeSectionTitle } from "./home-section-title";

/**
 * «Категории техники» на главной (`docs/pages/catalog-index.md`, раздел 1): все категории рубрики
 * «Техника» в порядке API и последней карточкой «Весь каталог». Нет дерева, рубрики или категорий —
 * блока нет.
 */
export function HomeCategoriesSection({ tree }: { tree: CategoryTree | null }) {
  const categories = findRubricByName(tree, HERO_CATALOG_RUBRIC)?.categories ?? [];
  if (categories.length === 0) return null;

  return (
    <section className="py-10 md:py-16">
      <Container>
        <div className="flex items-baseline justify-between gap-4">
          <HomeSectionTitle>Категории техники</HomeSectionTitle>
          <Link
            href={CATALOG_INDEX_HREF}
            className="inline-flex shrink-0 items-center gap-1 rounded-sm text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Весь каталог
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
          {categories.map((category) => (
            <li key={category.id} className="flex">
              <CategoryTile id={category.id} name={category.name} />
            </li>
          ))}
          <li className="flex">
            <CatalogIndexTile />
          </li>
        </ul>
      </Container>
    </section>
  );
}
