import { apiRequest } from "@/lib/api-client";
import type { CatalogueItem, PageResponse } from "@/types/api";

export type CatalogueProduct = { key: string; name: string; options: CatalogueItem[] };
export type CatalogueSection = { categoryId: number; categoryName: string; products: CatalogueProduct[] };

export async function loadCatalogue(): Promise<CatalogueItem[]> {
  const items: CatalogueItem[] = [];
  let page = 0;
  let totalPages = 1;
  while (page < totalPages) {
    const result = await apiRequest<PageResponse<CatalogueItem>>(`catalogue/items?page=${page}&size=100`);
    items.push(...result.content);
    totalPages = result.totalPages;
    page += 1;
  }
  return items;
}

export function groupCatalogue(items: CatalogueItem[]): CatalogueSection[] {
  const sections = new Map<number, CatalogueSection>();
  const products = new Map<string, CatalogueProduct>();
  for (const item of items) {
    let section = sections.get(item.categoryId);
    if (!section) {
      section = { categoryId: item.categoryId, categoryName: item.categoryName, products: [] };
      sections.set(item.categoryId, section);
    }
    const key = `${item.categoryId}:${item.name.toLowerCase()}`;
    const product = products.get(key);
    if (product) {
      product.options.push(item);
    } else {
      const created = { key, name: item.name, options: [item] };
      products.set(key, created);
      section.products.push(created);
    }
  }
  return [...sections.values()].sort((a, b) => a.categoryName.localeCompare(b.categoryName));
}

export function itemLabel(item: CatalogueItem): string {
  return item.optionName ? `${item.name} (${item.optionName})` : item.name;
}
