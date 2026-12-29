import { Procurement } from "@/features/catalogue/procurement";

export default async function ProcurePage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  return <Procurement key={category ?? "all"} initialCategoryId={category && /^\d+$/.test(category) ? Number(category) : null} />;
}
