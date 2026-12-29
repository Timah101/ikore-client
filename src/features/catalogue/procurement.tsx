"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { EmptyState, ErrorState, LoadingState } from "@/components/data-state";
import { groupCatalogue, itemLabel, loadCatalogue, type CatalogueProduct } from "@/features/catalogue/catalogue-data";
import { useClientProfile } from "@/features/profile/profile-context";
import { apiRequest } from "@/lib/api-client";
import { formatCurrency } from "@/lib/format";
import type { CatalogueItem, OrderDetail } from "@/types/api";

const MAX_QUANTITY = 9999;

type Quantities = Record<number, number>;
type SetQuantity = (itemId: number, value: number) => void;

export function Procurement({ initialCategoryId }: { initialCategoryId: number | null }) {
  const router = useRouter();
  const { profile } = useClientProfile();
  const [items, setItems] = useState<CatalogueItem[] | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(initialCategoryId);
  const [search, setSearch] = useState("");
  const [quantities, setQuantities] = useState<Quantities>({});
  const [editedAddress, setEditedAddress] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const deliveryAddress = editedAddress ?? profile?.deliveryAddress ?? "";

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoadError(null);
    try {
      setItems(await loadCatalogue());
    } catch (caught) {
      setLoadError(caught instanceof Error ? caught.message : "The catalogue could not be loaded.");
    }
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  const sections = useMemo(() => groupCatalogue(items ?? []), [items]);
  const term = search.trim().toLowerCase();
  const visibleSections = sections
    .filter((section) => term || categoryId === null || section.categoryId === categoryId)
    .map((section) => ({ ...section, products: term ? section.products.filter((product) => product.options.some((option) => itemLabel(option).toLowerCase().includes(term))) : section.products }))
    .filter((section) => section.products.length > 0);
  const lines = (items ?? []).filter((item) => (quantities[item.id] ?? 0) > 0).map((item) => ({ item, quantity: quantities[item.id] }));
  const total = lines.reduce((sum, line) => sum + line.item.price * line.quantity, 0);
  const categories: { id: number | null; name: string; count: number }[] = [
    { id: null, name: "Everything", count: sections.reduce((sum, section) => sum + section.products.length, 0) },
    ...sections.map((section) => ({ id: section.categoryId, name: section.categoryName, count: section.products.length })),
  ];

  const setQuantity: SetQuantity = (itemId, value) => {
    setQuantities((current) => ({ ...current, [itemId]: Math.min(MAX_QUANTITY, Math.max(0, Math.floor(value || 0))) }));
  };

  function chooseCategory(next: number | null) {
    setCategoryId(next);
    setSearch("");
  }

  async function submit() {
    if (!lines.length || !deliveryAddress.trim()) return;
    setSubmitting(true);
    setOrderError(null);
    try {
      const order = await apiRequest<OrderDetail>("orders", {
        method: "POST",
        body: JSON.stringify({ items: lines.map(({ item, quantity }) => ({ itemId: item.id, quantity })), deliveryAddress, notes: notes.trim() || null }),
      });
      router.push(`/orders/${encodeURIComponent(order.reference)}?created=1`);
    } catch (caught) {
      setOrderError(caught instanceof Error ? caught.message : "The order could not be placed.");
      setSubmitting(false);
    }
  }

  return <>
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <h1 className="text-4xl leading-tight sm:text-[2.75rem]">Catalogue</h1>
      <label className="block w-full sm:w-80"><span className="sr-only">Search items</span><input className="input" type="search" placeholder="Search items" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
    </div>
    {loadError ? <ErrorState message={loadError} onRetry={() => void load()} /> : !items ? <LoadingState label="Loading the catalogue" /> : items.length === 0 ? <EmptyState title="Nothing available right now" message="Contact Ikore to check when stock is back." /> :
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[12.5rem_minmax(0,1fr)_22rem] xl:gap-10">
        <nav aria-label="Categories" className="-mx-4 min-w-0 overflow-x-auto px-4 sm:-mx-8 sm:px-8 lg:col-span-2 lg:mx-0 lg:px-0 xl:sticky xl:top-[92px] xl:col-span-1 xl:max-h-[calc(100dvh-7.5rem)] xl:self-start">
          <ul className="flex gap-2 xl:flex-col xl:gap-0.5">
            {categories.map((category) => {
              const active = !term && category.id === categoryId;
              return <li key={category.id ?? "all"} className="shrink-0">
                <button aria-pressed={active} onClick={() => chooseCategory(category.id)} className={`flex w-full items-baseline justify-between gap-3 whitespace-nowrap rounded-md border px-3 py-2 text-left text-[0.9375rem] xl:whitespace-normal ${active ? "border-[var(--forest)] bg-[var(--forest)] font-semibold text-white" : "border-[var(--line-strong)] hover:bg-[var(--sage-soft)] xl:border-transparent"}`}>{category.name}<span className={`text-sm tabular-nums ${active ? "text-white/80" : "text-[var(--ink-soft)]"}`}>{category.count}</span></button>
              </li>;
            })}
          </ul>
        </nav>

        <div className="min-w-0 space-y-10">
          {visibleSections.length === 0 ? <p className="text-[var(--ink-soft)]">Nothing matches &ldquo;{search.trim()}&rdquo;. Try a shorter word.</p> : visibleSections.map((section) => <section key={section.categoryId} aria-labelledby={`category-${section.categoryId}`}>
            <h2 id={`category-${section.categoryId}`} className="border-b-2 border-[var(--forest)] pb-2 text-xl">{section.categoryName}</h2>
            <ul className="divide-y divide-[var(--line)]">{section.products.map((product) => <ProductRow key={product.key} product={product} quantities={quantities} setQuantity={setQuantity} />)}</ul>
          </section>)}
        </div>

        <aside id="your-order" aria-labelledby="your-order-heading" className="sheet p-5 lg:sticky lg:top-[92px] lg:max-h-[calc(100dvh-7.5rem)] lg:self-start lg:overflow-y-auto">
          <h2 id="your-order-heading" className="text-xl">Your order</h2>
          {lines.length === 0 ? <p className="mt-2 leading-7 text-[var(--ink-soft)]">Add items from the catalogue and they will be listed here.</p> : <>
            <ul className="mt-3 divide-y divide-[var(--line)]">{lines.map(({ item, quantity }) => <li key={item.id} className="grid grid-cols-[1fr_auto] gap-x-4 py-3">
              <span className="font-medium">{itemLabel(item)}</span>
              <span className="text-right font-semibold tabular-nums">{formatCurrency(item.price * quantity)}</span>
              <span className="text-sm text-[var(--ink-soft)]">{quantity} × {item.unit}</span>
              <button className="text-right text-sm font-medium text-[var(--danger)] hover:underline" aria-label={`Remove ${itemLabel(item)}`} onClick={() => setQuantity(item.id, 0)}>Remove</button>
            </li>)}</ul>
            <div className="mt-2 flex items-baseline justify-between gap-3 border-t-2 border-[var(--ink)] pt-4"><span className="font-semibold">Total</span><span className="brand-type text-2xl tabular-nums">{formatCurrency(total)}</span></div>
            <div className="mt-6 space-y-4">
              <label className="block"><span className="field-label">Deliver to</span><textarea className="input min-h-20 resize-y" value={deliveryAddress} onChange={(event) => setEditedAddress(event.target.value)} maxLength={500} required /></label>
              <label className="block"><span className="field-label">Note for Ikore <span className="field-hint">(optional)</span></span><textarea className="input min-h-16 resize-y" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} /></label>
              {orderError ? <ErrorState message={orderError} /> : null}
              <button className="button button-primary w-full" disabled={!deliveryAddress.trim() || submitting} onClick={() => void submit()}>{submitting ? "Placing order" : "Place order"}</button>
              <p className="text-sm leading-6 text-[var(--ink-soft)]">{deliveryAddress.trim() ? "You pay by bank transfer after placing the order." : "Enter a delivery address to place the order."}</p>
            </div>
          </>}
        </aside>
      </div>}
    {lines.length ? <a href="#your-order" className="fixed inset-x-3 bottom-3 z-20 flex items-center justify-between gap-4 rounded-lg bg-[var(--forest)] px-5 py-3.5 font-semibold text-white shadow-lg lg:hidden"><span>Review order ({lines.length})</span><span className="tabular-nums">{formatCurrency(total)}</span></a> : null}
  </>;
}

function ProductRow({ product, quantities, setQuantity }: { product: CatalogueProduct; quantities: Quantities; setQuantity: SetQuantity }) {
  const [selectedId, setSelectedId] = useState(product.options[0].id);
  const item = product.options.find((option) => option.id === selectedId) ?? product.options[0];
  const hasChoice = product.options.length > 1;
  const quantity = quantities[item.id] ?? 0;
  const label = itemLabel(item);
  return <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-3 py-4">
    <div className="min-w-0">
      <h3 className="text-[1.0625rem]">{hasChoice ? product.name : label}</h3>
      <p className="mt-0.5"><span className="font-semibold tabular-nums">{formatCurrency(item.price)}</span> <span className="text-[var(--ink-soft)]">per {item.unit}</span></p>
    </div>
    <div className="flex w-[8.25rem] justify-end"><QuantityControl key={item.id} label={label} quantity={quantity} onChange={(value) => setQuantity(item.id, value)} /></div>
    {hasChoice ? <fieldset className="col-span-2 flex flex-wrap gap-2"><legend className="sr-only">Choose {product.name}</legend>{product.options.map((option) => <label key={option.id} className="option"><input type="radio" className="sr-only" name={`option-${product.key}`} checked={option.id === item.id} onChange={() => setSelectedId(option.id)} />{option.optionName || "Standard"}{quantities[option.id] ? <span className="rounded bg-[var(--forest)] px-1.5 text-xs font-semibold leading-5 text-white">{quantities[option.id]}</span> : null}</label>)}</fieldset> : null}
  </li>;
}

function QuantityControl({ label, quantity, onChange }: { label: string; quantity: number; onChange: (value: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [moveFocus, setMoveFocus] = useState(false);

  function step(value: number) {
    setDraft(null);
    setMoveFocus(value === 0 || quantity === 0);
    onChange(value);
  }

  if (quantity === 0 && draft === null) {
    return <button key="add" autoFocus={moveFocus} className="button button-secondary min-w-24" aria-label={`Add ${label}`} onClick={() => step(1)}>Add</button>;
  }
  return <div className="stepper">
    <button aria-label={`One less ${label}`} onClick={() => step(Math.max(0, quantity - 1))}>−</button>
    <input aria-label={`Quantity of ${label}`} type="number" min="0" max={MAX_QUANTITY} step="1" inputMode="numeric" value={draft ?? quantity} onChange={(event) => { setDraft(event.target.value); onChange(Number(event.target.value)); }} onBlur={() => setDraft(null)} />
    <button key="more" autoFocus={moveFocus} aria-label={`One more ${label}`} onClick={() => step(quantity + 1)}>+</button>
  </div>;
}
