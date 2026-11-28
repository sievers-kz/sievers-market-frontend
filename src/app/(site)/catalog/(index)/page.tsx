import type { Metadata } from "next";

import { CatalogIndexBreadcrumbs } from "@/components/catalog/catalog-index-breadcrumbs";
import { CatalogIndexView } from "@/components/catalog/catalog-index-view";
import { Container } from "@/components/layout/container";
import { toCatalogMenuTree, type CatalogMenuTree } from "@/components/layout/catalog-menu-tree";
import { getCategoryTree } from "@/lib/api";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Каталог",
  description:
    "Каталог Sievers Market: все категории и подкатегории техники и оборудования для агробизнеса в Казахстане.",
  alternates: { canonical: "/catalog" },
};

/** Рубрики с категориями. Ошибка дерева не роняет страницу и сборку: `null` → «Каталог временно недоступен». */
async function loadRubrics(): Promise<CatalogMenuTree | null> {
  try {
    const tree = await getCategoryTree();
    return toCatalogMenuTree(tree).filter((rubric) => rubric.categories.length > 0);
  } catch (error) {
    console.error("Каталог: не удалось загрузить дерево каталога", error);
    return null;
  }
}

/**
 * Общая страница каталога (`docs/pages/catalog-index.md`, раздел 2). Лежит в группе `(index)`,
 * чтобы её `loading.tsx` не становился первой границей загрузки для `/catalog/[categoryId]`.
 */
export default async function CatalogIndexPage() {
  const rubrics = await loadRubrics();

  return (
    <main className="flex-1 bg-muted py-8">
      <Container className="flex flex-col gap-6">
        <CatalogIndexBreadcrumbs />
        <h1 className="text-2xl font-semibold lg:text-3xl">Каталог</h1>
        <CatalogIndexView rubrics={rubrics} />
      </Container>
    </main>
  );
}
