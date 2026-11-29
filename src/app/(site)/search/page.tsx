import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import {
  getFilterChips,
  getSectionChip,
  sanitizeCatalogParams,
} from "@/components/catalog/catalog-filter-fields";
import { CatalogFilterPanel } from "@/components/catalog/catalog-filter-panel";
import { CatalogFiltersDialog } from "@/components/catalog/catalog-filters-dialog";
import { CatalogListings } from "@/components/catalog/catalog-listings";
import { CatalogListingsSkeleton } from "@/components/catalog/catalog-listings-skeleton";
import { loadCatalogFilters } from "@/components/catalog/load-catalog-filters";
import {
  buildCatalogHref,
  isUuid,
  parseCatalogParams,
  parseSearchText,
  type CatalogScope,
} from "@/components/catalog/search-params";
import { SearchSectionTree } from "@/components/catalog/search-section-tree";
import { SearchSectionTreeSkeleton } from "@/components/catalog/search-section-tree-skeleton";
import { resolveSearchSection } from "@/components/catalog/search-sections";
import { Container } from "@/components/layout/container";
import { getAllCities, getCategoryTree } from "@/lib/api";
import type { CategoryTree } from "@/lib/api/catalog";

/** Сбой дерева каталога не роняет поиск: без него просто нет карточки разделов. */
async function loadCatalogTree(): Promise<CategoryTree | null> {
  try {
    return await getCategoryTree();
  } catch (error) {
    console.error("Поиск: дерево каталога не загрузилось", error);
    return null;
  }
}

async function findCityName(cityId: string | undefined): Promise<string | undefined> {
  if (!isUuid(cityId)) return undefined;
  try {
    return (await getAllCities()).find((city) => city.id === cityId)?.name;
  } catch {
    return undefined;
  }
}

function cityTitle(cityName: string | undefined): string {
  return cityName ? `Объявления: ${cityName}` : "Объявления в выбранном городе";
}

export async function generateMetadata({ searchParams }: PageProps<"/search">): Promise<Metadata> {
  const raw = await searchParams;
  const text = parseSearchText(raw.q);
  const city = Array.isArray(raw.city) ? raw.city[0] : raw.city;
  return {
    title: text ? `Поиск: ${text}` : cityTitle(await findCityName(city)),
    // Выдача поиска это копии карточек каталога, в индекс её не пускаем.
    robots: { index: false, follow: true },
  };
}

/**
 * Поиск по всему каталогу (`searchListing`): текст из шапки и/или город (вход с карты главной).
 * В сайдбаре дерево разделов с количеством (`facets`), выбор раздела сужает выдачу. Атрибуты
 * бэкенд принимает только вместе с `subcategory_id`, поэтому их фильтры появляются после
 * выбора подкатегории.
 */
export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const raw = await searchParams;
  const text = parseSearchText(raw.q);
  const scope: CatalogScope = { kind: "search", text };
  const parsed = parseCatalogParams(raw, text !== undefined);

  const catalog = await loadCatalogTree();
  const section = resolveSearchSection(catalog, parsed.categoryId, parsed.subcategoryId);
  const rawParams = {
    ...parsed,
    categoryId: section.category?.id,
    subcategoryId: section.subcategory?.id,
  };

  // Города и атрибуты подкатегории: по ним отсекаем лишнее из URL (иначе поиск ответит 422).
  const filterData = await loadCatalogFilters(rawParams.subcategoryId);
  const listParams = sanitizeCatalogParams(rawParams, filterData);
  // Без текста страница держится на городе: нет ни того, ни другого — на главную.
  if (!text && !listParams.cityId) redirect("/");

  const searchHref = buildCatalogHref(scope, listParams);
  const sectionChip = getSectionChip(listParams, section);
  // Без текста город задаёт саму страницу (он в заголовке), снять его чипом нельзя.
  const filterChips = getFilterChips(listParams, filterData).filter(
    (chip) => text !== undefined || chip.id !== "city",
  );
  const chips = sectionChip ? [sectionChip, ...filterChips] : filterChips;
  const formProps = {
    scope,
    params: listParams,
    cities: filterData.cities,
    fields: filterData.fields,
  };
  const cityName = filterData.cities?.find((city) => city.id === listParams.cityId)?.name;
  const sections = (
    <Suspense key={`sections:${searchHref}`} fallback={<SearchSectionTreeSkeleton />}>
      <SearchSectionTree scope={scope} params={listParams} catalog={catalog} />
    </Suspense>
  );

  return (
    <main className="flex-1 bg-muted py-8">
      <Container className="flex flex-col gap-6">
        <h1 className="text-2xl font-semibold wrap-anywhere lg:text-3xl">
          {text ? `Результаты по запросу «${text}»` : cityTitle(cityName)}
        </h1>

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[304px_minmax(0,1fr)]">
          <div className="hidden min-w-0 flex-col gap-4 lg:flex">
            {sections}
            {/* key: форма заново берёт значения из URL после чипов, «назад» и т. п. */}
            <CatalogFilterPanel key={searchHref} {...formProps} />
          </div>

          <section aria-label="Объявления" className="flex min-w-0 flex-col gap-4">
            {/* Без key: см. страницу каталога (ключ не должен совпадать с соседним Suspense). */}
            <CatalogFiltersDialog count={filterChips.length} sections={sections} {...formProps} />

            {/* Новый key при смене q, раздела, фильтров, сортировки, страницы монтирует новую
                границу со скелетоном: loading.tsx на смену searchParams не срабатывает. */}
            <Suspense
              key={searchHref}
              fallback={<CatalogListingsSkeleton scope={scope} params={listParams} chips={chips} />}
            >
              <CatalogListings scope={scope} params={listParams} chips={chips} />
            </Suspense>
          </section>
        </div>
      </Container>
    </main>
  );
}
