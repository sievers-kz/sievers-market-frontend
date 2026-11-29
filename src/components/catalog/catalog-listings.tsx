import { notFound } from "next/navigation";

import { CatalogEmpty } from "./catalog-empty";
import type { FilterChip } from "./catalog-filter-fields";
import { CatalogFilterChips } from "./catalog-filter-chips";
import { CatalogListHeader } from "./catalog-list-header";
import { CatalogPagination } from "./catalog-pagination";
import { CatalogSortSelect } from "./catalog-sort-select";
import { formatFound } from "./format-found";
import { ListingGrid } from "./listing-grid";
import { loadListings } from "./load-listings";
import {
  buildCatalogHref,
  hasCatalogFilters,
  resetCatalogFilters,
  type CatalogParams,
  type CatalogScope,
} from "./search-params";
import { ViewToggle } from "./view-toggle";

interface CatalogListingsProps {
  scope: CatalogScope;
  /** Уже очищенные параметры (`sanitizeCatalogParams`): иначе поиск ответит 422. */
  params: CatalogParams;
  /** Выбранные фильтры: чипы под шапкой списка. */
  chips: readonly FilterChip[];
}

/**
 * Список объявлений. Грузится внутри `Suspense` с `key` по параметрам (см. страницу каталога):
 * при смене фильтра показывается скелетон, сайдбар остаётся на месте.
 */
export async function CatalogListings({ scope, params, chips }: CatalogListingsProps) {
  const listings = await loadListings(scope, params);

  if (listings && params.page > Math.max(listings.pages, 1)) notFound();

  const resetHref = buildCatalogHref(scope, resetCatalogFilters(params, scope));
  const filtered = hasCatalogFilters(params) || (listings === null && scope.kind === "category");

  return (
    <>
      <CatalogListHeader
        title={<p>{formatFound(listings?.total ?? 0)}</p>}
        actions={
          <>
            <CatalogSortSelect scope={scope} params={params} />
            <ViewToggle scope={scope} params={params} />
          </>
        }
      />

      <CatalogFilterChips scope={scope} params={params} chips={chips} />

      {listings && listings.items.length > 0 ? (
        <ListingGrid listings={listings.items} view={params.view} />
      ) : (
        <CatalogEmpty
          resetHref={filtered ? resetHref : undefined}
          query={scope.kind === "search" ? scope.text : undefined}
        />
      )}

      {listings && <CatalogPagination scope={scope} params={params} pages={listings.pages} />}
    </>
  );
}
