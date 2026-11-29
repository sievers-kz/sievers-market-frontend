"use client";

import { ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import Link from "next/link";
import { useContext, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { FiltersDialogNavigateContext } from "./catalog-filters-dialog";
import type { SearchSectionTree, SectionCategory, SectionRow } from "./search-sections";

/** Сначала столько категорий в группе, остальные под «Показать все». */
const VISIBLE_CATEGORIES = 6;

/** Сдвиг уровня 16 px: `pl-2` (8) у верхнего уровня, дальше +16. */
const LEVEL_PADDING = ["pl-2", "pl-6", "pl-10"] as const;
type Level = 0 | 1 | 2;

const ROW_CLASS =
  "flex min-h-10 w-full items-center gap-2 rounded-lg py-2 pr-2 text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Количество и колонка 16 px под стрелку (зарезервирована и у строк без стрелки). */
function RowEnd({ count, arrow }: { count: number; arrow?: ReactNode }) {
  return (
    <span className="ml-auto flex shrink-0 items-center gap-2 font-normal text-muted-foreground">
      <span>{count}</span>
      <span className="flex w-4 justify-center">{arrow}</span>
    </span>
  );
}

function SectionLink({
  row,
  level,
  strong,
  arrow,
}: {
  row: SectionRow;
  level: Level;
  strong?: boolean;
  arrow?: ReactNode;
}) {
  const closeDialog = useContext(FiltersDialogNavigateContext);
  return (
    <Link
      href={row.href}
      scroll={false}
      aria-current={row.active ? "page" : undefined}
      onClick={() => closeDialog?.()}
      className={cn(
        ROW_CLASS,
        LEVEL_PADDING[level],
        row.active ? "bg-accent font-medium text-accent-foreground" : "hover:bg-muted",
        strong && "font-medium",
      )}
    >
      <span className="min-w-0 wrap-anywhere">{row.name}</span>
      <RowEnd count={row.count} arrow={arrow} />
    </Link>
  );
}

function CategoryRows({ category }: { category: SectionCategory }) {
  const Arrow = category.expanded ? ChevronDown : ChevronRight;
  return (
    <li>
      <SectionLink
        row={category}
        level={1}
        strong={category.expanded}
        arrow={category.hasSubcategories ? <Arrow className="size-4" aria-hidden /> : undefined}
      />
      {category.subcategories.length > 0 && (
        <ul className="flex flex-col gap-1 pt-1">
          {category.subcategories.map((subcategory) => (
            <li key={subcategory.id}>
              <SectionLink row={subcategory} level={2} />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * Категории группы: первые 6 и «Показать все (N)»; выбранная видна и за пределами шести.
 * Подкатегории не обрезаются, внутренней прокрутки нет.
 */
function CategoryList({ categories }: { categories: SectionCategory[] }) {
  const [showAll, setShowAll] = useState(false);
  const hidden = categories.length > VISIBLE_CATEGORIES;
  const visible =
    showAll || !hidden
      ? categories
      : categories.filter((category, index) => index < VISIBLE_CATEGORIES || category.expanded);

  return (
    <ul className="flex flex-col gap-1">
      {visible.map((category) => (
        <CategoryRows key={category.id} category={category} />
      ))}
      {hidden && (
        <li>
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll((current) => !current)}
            className={cn(
              ROW_CLASS,
              LEVEL_PADDING[1],
              "font-medium text-primary hover:bg-muted",
            )}
          >
            {showAll ? "Свернуть" : `Показать все (${categories.length})`}
            {showAll ? (
              <ChevronUp className="size-4" aria-hidden />
            ) : (
              <ChevronDown className="size-4" aria-hidden />
            )}
          </button>
        </li>
      )}
    </ul>
  );
}

/**
 * Дерево разделов поиска: «Все результаты», категории (сгруппированные по рубрикам, если рубрик
 * несколько) и подкатегории раскрытой категории. Строки разделов это ссылки: выбор сужает
 * выдачу, текст, город и цена сохраняются. Рубрика только раскрывает группу.
 * В диалоге «Фильтры» переход по строке закрывает диалог.
 */
export function SearchSectionTreeView({ tree }: { tree: SearchSectionTree }) {
  const grouped = tree.rubrics.length > 1;
  const [openRubrics, setOpenRubrics] = useState<ReadonlySet<string>>(() => {
    const selected = tree.rubrics.find((rubric) => rubric.selected) ?? tree.rubrics[0];
    return new Set([selected.id]);
  });

  function toggleRubric(id: string) {
    setOpenRubrics((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <nav aria-labelledby="search-sections-title" className="rounded-2xl bg-card p-4">
      <h2 id="search-sections-title" className="sr-only">
        Разделы
      </h2>
      <ul className="flex flex-col gap-1">
        <li>
          <SectionLink row={tree.all} level={0} strong />
        </li>
        {grouped ? (
          tree.rubrics.map((rubric) => {
            const open = openRubrics.has(rubric.id);
            const Arrow = open ? ChevronDown : ChevronRight;
            return (
              <li key={rubric.id} className="flex flex-col gap-1">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => toggleRubric(rubric.id)}
                  className={cn(ROW_CLASS, LEVEL_PADDING[0], "font-medium hover:bg-muted")}
                >
                  <span className="min-w-0 wrap-anywhere">{rubric.name}</span>
                  <RowEnd count={rubric.count} arrow={<Arrow className="size-4" aria-hidden />} />
                </button>
                {open && <CategoryList categories={rubric.categories} />}
              </li>
            );
          })
        ) : (
          <li>
            <CategoryList categories={tree.rubrics[0].categories} />
          </li>
        )}
      </ul>
    </nav>
  );
}
