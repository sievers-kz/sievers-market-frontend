import { CatalogFilterPanelSkeleton } from "@/components/catalog/catalog-filter-panel-skeleton";
import { CatalogListHeader } from "@/components/catalog/catalog-list-header";
import { ListingGridSkeleton } from "@/components/catalog/listing-grid-skeleton";
import { SearchSectionTreeSkeleton } from "@/components/catalog/search-section-tree-skeleton";
import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function SearchLoading() {
  return (
    <main className="flex-1 bg-muted py-8" aria-busy="true">
      <Container className="flex flex-col gap-6">
        <Skeleton className="h-8 w-72 max-w-full lg:h-9" />

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[304px_minmax(0,1fr)]">
          <div className="hidden min-w-0 flex-col gap-4 lg:flex">
            <SearchSectionTreeSkeleton />
            <CatalogFilterPanelSkeleton />
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <Skeleton className="h-10 w-full rounded-md lg:hidden" />
            <CatalogListHeader title={<Skeleton className="h-5 w-48" />} />
            <ListingGridSkeleton view="grid" />
          </div>
        </div>
      </Container>
    </main>
  );
}
