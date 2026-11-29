// Только сервер: вызывается из серверных компонентов списка и дерева разделов поиска.
import { cache } from "react";

import { getListingsCatalog, isApiError, searchListing, type ListingSearchQuery } from "@/lib/api";

import { toSearchAttributes, toSearchRanges } from "./catalog-filter-fields";
import { needsCatalogSearch, type CatalogParams, type CatalogScope } from "./search-params";

/** 12 делится на 3 колонки плитки. */
export const PAGE_SIZE = 12;

/**
 * Один запрос поиска на рендер страницы: список и дерево разделов стоят в разных `Suspense`,
 * но читают один ответ. `cache` сравнивает аргументы по значению только у примитивов,
 * поэтому ключ это тело запроса строкой.
 */
const searchListingOnce = cache((body: string) => searchListing(JSON.parse(body) as ListingSearchQuery));

/**
 * Поиск (`searchListing`) по параметрам области. 422 показываем пустым списком, а не ошибкой:
 * при правильном разборе URL его быть не должно.
 */
async function searchListings(scope: CatalogScope, params: CatalogParams) {
  const body: ListingSearchQuery = {
    text: scope.kind === "search" ? (scope.text ?? null) : null,
    category_id: scope.kind === "category" ? scope.categoryId : (params.categoryId ?? null),
    subcategory_id: params.subcategoryId ?? null,
    city_id: params.cityId ?? null,
    price_min: params.priceMin ?? null,
    price_max: params.priceMax ?? null,
    attributes: toSearchAttributes(params.attributes),
    attribute_ranges: toSearchRanges(params.ranges),
    sort: params.sort ?? null,
    page: params.page,
    limit: PAGE_SIZE,
  };

  try {
    return await searchListingOnce(JSON.stringify(body));
  } catch (error) {
    if (isApiError(error) && error.status === 422) {
      console.error(`${scope.kind === "search" ? "Поиск" : "Каталог"}: поиск ответил 422`, error);
      return null;
    }
    throw error;
  }
}

/**
 * Каталог без фильтров и сортировки берёт список из базы (`getListingsCatalog`), с ними поиск
 * (`category_id` всегда). Поиск (`/search`) всегда `searchListing`: текст, если есть, и
 * выбранный раздел (`category_id`, `subcategory_id`).
 */
export async function loadListings(scope: CatalogScope, params: CatalogParams) {
  if (scope.kind === "category" && !needsCatalogSearch(params)) {
    return getListingsCatalog({
      category_id: scope.categoryId,
      subcategory_id: params.subcategoryId,
      page: params.page,
      limit: PAGE_SIZE,
    });
  }
  return searchListings(scope, params);
}

/** Количества по разделам (`facets`) из того же ответа поиска; `null` при 422. */
export async function loadSearchFacets(scope: CatalogScope, params: CatalogParams) {
  return (await searchListings(scope, params))?.facets ?? null;
}
