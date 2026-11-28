import { catalogCategoryHref } from "@/components/layout/catalog-menu-tree";
import type { CategoryTree } from "@/lib/api/catalog";

/** Рубрика, категории которой показывает блок «Категории техники» на главной. */
export const HERO_CATALOG_RUBRIC = "Техника";

/** Категории-чипы под поиском hero. Нет такой категории в дереве — нет чипа. */
export const HERO_CHIP_CATEGORIES = ["Тракторы", "Комбайны", "Сеялки", "Опрыскиватели"] as const;

/** Сравнение названий без регистра и пробелов по краям. */
function sameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/**
 * Рубрика из дерева с тем же названием. У рубрик в API нет `slug`, поэтому сопоставление по
 * названию: переименование рубрики в базе спрячет блок категорий (расхождение, см. спецификацию).
 */
export function findRubricByName(tree: CategoryTree | null, name: string) {
  return tree?.find((rubric) => sameName(rubric.name, name));
}

/** Чипы hero: категории из `HERO_CHIP_CATEGORIES`, найденные в дереве по названию (в любой рубрике). */
export function heroChips(tree: CategoryTree | null): { label: string; href: string }[] {
  if (!tree) return [];
  const categories = tree.flatMap((rubric) => rubric.categories);
  return HERO_CHIP_CATEGORIES.flatMap((label) => {
    const category = categories.find((c) => sameName(c.name, label));
    return category ? [{ label, href: catalogCategoryHref(category.id) }] : [];
  });
}
