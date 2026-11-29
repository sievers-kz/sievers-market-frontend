import type { CategoryTree } from "@/lib/api/catalog";
import type { components } from "@/lib/api/schema";

import type { SearchSection } from "./catalog-filter-fields";

type SearchFacets = components["schemas"]["SearchFacets"];

/** Строка дерева разделов: ссылка на раздел с количеством найденного. */
export interface SectionRow {
  id: string;
  name: string;
  count: number;
  href: string;
  /** Выбранный раздел (`aria-current`). */
  active: boolean;
}

export interface SectionCategory extends SectionRow {
  /** Раскрыта ветка выбранной категории: под ней её подкатегории. */
  expanded: boolean;
  /** Есть подкатегории с найденным: у строки стрелка. */
  hasSubcategories: boolean;
  /** Только у раскрытой категории. */
  subcategories: SectionRow[];
}

export interface SectionRubric {
  id: string;
  name: string;
  /** Сумма видимых категорий: фильтра по рубрике у бэкенда нет. */
  count: number;
  /** В рубрике выбранная категория: группа открыта сразу. */
  selected: boolean;
  categories: SectionCategory[];
}

export interface SearchSectionTree {
  all: SectionRow;
  /** Одна рубрика: уровня рубрик нет, категории идут сразу под «Все результаты». */
  rubrics: SectionRubric[];
}

export interface SelectedSection {
  categoryId?: string;
  subcategoryId?: string;
}

function countOf(counts: Readonly<Record<string, number>>, id: string): number {
  return Object.hasOwn(counts, id) ? counts[id] : 0;
}

/**
 * Дерево разделов поиска: названия и порядок из дерева каталога, количества из `facets`.
 * Видны только разделы с найденным, выбранный виден и при нуле. `hrefFor` строит ссылку
 * на раздел (обе `undefined` = «Все результаты»). Нечего показать — `null`.
 */
export function buildSearchSectionTree(
  catalog: CategoryTree,
  facets: SearchFacets,
  selected: SelectedSection,
  hrefFor: (categoryId: string | undefined, subcategoryId: string | undefined) => string,
): SearchSectionTree | null {
  const rubrics: SectionRubric[] = [];

  for (const rubric of catalog) {
    const categories: SectionCategory[] = [];

    for (const category of rubric.categories) {
      const count = countOf(facets.categories, category.id);
      const isSelected = category.id === selected.categoryId;
      if (count === 0 && !isSelected) continue;

      const subcategories = category.subcategories.flatMap((subcategory) => {
        const subcategoryCount = countOf(facets.subcategories, subcategory.id);
        const active = subcategory.id === selected.subcategoryId;
        if (subcategoryCount === 0 && !active) return [];
        return [
          {
            id: subcategory.id,
            name: subcategory.name,
            count: subcategoryCount,
            href: hrefFor(category.id, subcategory.id),
            active,
          },
        ];
      });

      categories.push({
        id: category.id,
        name: category.name,
        count,
        href: hrefFor(category.id, undefined),
        active: isSelected && selected.subcategoryId === undefined,
        expanded: isSelected,
        hasSubcategories: subcategories.length > 0,
        subcategories: isSelected ? subcategories : [],
      });
    }

    if (categories.length === 0) continue;
    rubrics.push({
      id: rubric.id,
      name: rubric.name,
      count: categories.reduce((sum, category) => sum + category.count, 0),
      selected: categories.some((category) => category.expanded),
      categories,
    });
  }

  if (rubrics.length === 0) return null;

  return {
    all: {
      id: "all",
      name: "Все результаты",
      count: Object.values(facets.categories).reduce((sum, count) => sum + count, 0),
      href: hrefFor(undefined, undefined),
      active: selected.categoryId === undefined && selected.subcategoryId === undefined,
    },
    rubrics,
  };
}

/**
 * Раздел из URL по дереву каталога. Категория подкатегории берётся из дерева, даже если
 * `category` в URL нет или он другой. Неизвестные id молча отбрасываются; дерево не
 * загрузилось — раздела нет (проверить нечем).
 */
export function resolveSearchSection(
  catalog: CategoryTree | null,
  categoryId: string | undefined,
  subcategoryId: string | undefined,
): SearchSection {
  if (!catalog) return {};
  const categories = catalog.flatMap((rubric) => rubric.categories);

  if (subcategoryId) {
    for (const category of categories) {
      const subcategory = category.subcategories.find((item) => item.id === subcategoryId);
      if (subcategory) {
        return {
          category: { id: category.id, name: category.name },
          subcategory: { id: subcategory.id, name: subcategory.name },
        };
      }
    }
  }

  const category = categoryId ? categories.find((item) => item.id === categoryId) : undefined;
  return category ? { category: { id: category.id, name: category.name } } : {};
}
