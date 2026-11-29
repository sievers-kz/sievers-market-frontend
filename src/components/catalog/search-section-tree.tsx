import type { CategoryTree } from "@/lib/api/catalog";

import { loadSearchFacets } from "./load-listings";
import { buildCatalogHref, withSection, type CatalogParams, type CatalogScope } from "./search-params";
import { SearchSectionTreeView } from "./search-section-tree-view";
import { buildSearchSectionTree } from "./search-sections";

interface SearchSectionTreeProps {
  scope: CatalogScope;
  params: CatalogParams;
  /** `null`: дерево каталога не загрузилось, карточки разделов нет. */
  catalog: CategoryTree | null;
}

/**
 * Карточка разделов поиска. Количества из того же ответа `searchListing`, что и список
 * (`loadListings` закэширован на рендер). Нет дерева каталога или `facets` пусты — ничего.
 */
export async function SearchSectionTree({ scope, params, catalog }: SearchSectionTreeProps) {
  if (!catalog) return null;
  const facets = await loadSearchFacets(scope, params);
  if (!facets) return null;

  const tree = buildSearchSectionTree(
    catalog,
    facets,
    { categoryId: params.categoryId, subcategoryId: params.subcategoryId },
    (categoryId, subcategoryId) => buildCatalogHref(scope, withSection(params, categoryId, subcategoryId)),
  );
  return tree ? <SearchSectionTreeView tree={tree} /> : null;
}
