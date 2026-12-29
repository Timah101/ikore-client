"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ClientLogo } from "@/components/client-logo";
import { ErrorState, LoadingState } from "@/components/data-state";
import { StatusBadge } from "@/components/status-badge";
import { groupCatalogue, loadCatalogue, type CatalogueSection } from "@/features/catalogue/catalogue-data";
import { OrderProgress } from "@/features/orders/order-progress";
import { OrderRows } from "@/features/orders/order-rows";
import { useClientProfile } from "@/features/profile/profile-context";
import { apiRequest } from "@/lib/api-client";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { OrderStatus, OrderSummary, PageResponse } from "@/types/api";

const openStatuses: OrderStatus[] = ["AWAITING_PAYMENT", "PAYMENT_SUBMITTED", "PAID", "PROCUREMENT_IN_PROGRESS", "OUT_FOR_DELIVERY", "DELIVERED"];

export function ClientDashboard() {
  const { profile } = useClientProfile();
  const [open, setOpen] = useState<OrderSummary[] | null>(null);
  const [recent, setRecent] = useState<OrderSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    await Promise.resolve();
    setError(null);
    try {
      const [openPages, completed] = await Promise.all([
        Promise.all(openStatuses.map((status) => apiRequest<PageResponse<OrderSummary>>(`orders?status=${status}&size=5`))),
        apiRequest<PageResponse<OrderSummary>>("orders?status=COMPLETED&size=5"),
      ]);
      setOpen(openPages.flatMap((page) => page.content).sort((a, b) => Date.parse(b.createdAt ?? "") - Date.parse(a.createdAt ?? "")).slice(0, 5));
      setRecent(completed.content);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Your orders could not be loaded.");
    }
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  return <div className="space-y-14">
    <header className="flex flex-col gap-6 sm:flex-row sm:items-center">
      {profile ? <>
        <ClientLogo name={profile.businessName} url={profile.logoUrl} size="large" />
        <div className="min-w-0">
          <h1 className="text-4xl leading-[1.05] sm:text-[3.25rem]">{profile.businessName}</h1>
          <p className="mt-2 text-[var(--ink-soft)]">{profile.deliveryAddress ? `Delivering to ${profile.deliveryAddress}` : "No delivery address saved. You can enter one when you order."}</p>
        </div>
      </> : <h1 className="text-4xl leading-[1.05] sm:text-[3.25rem]">Home</h1>}
      <Link href="/procure" className="button button-primary shrink-0 sm:ml-auto">Start an order</Link>
    </header>

    {error ? <ErrorState message={error} onRetry={() => void load()} /> : !open || !recent ? <LoadingState label="Loading your orders" /> : <>
      {open.length ? <section aria-labelledby="current-orders">
        <SectionHeading id="current-orders" title="Orders in progress" href="/orders" linkLabel="All orders" />
        <div className="grid gap-4 lg:grid-cols-2">{open.map((order) => <OpenOrder key={order.reference} order={order} />)}</div>
      </section> : null}
      <CatalogueIndex hasOpenOrders={open.length > 0} />
      {recent.length ? <section aria-labelledby="recent-orders">
        <SectionHeading id="recent-orders" title="Recently received" href="/history" linkLabel="Full history" />
        <OrderRows orders={recent} />
      </section> : null}
    </>}
  </div>;
}

function SectionHeading({ id, title, href, linkLabel }: { id: string; title: string; href: string; linkLabel: string }) {
  return <div className="mb-5 flex items-baseline justify-between gap-4"><h2 id={id} className="text-2xl">{title}</h2><Link href={href} className="text-link">{linkLabel}</Link></div>;
}

function OpenOrder({ order }: { order: OrderSummary }) {
  const needsPayment = order.status === "AWAITING_PAYMENT";
  return <Link href={`/orders/${encodeURIComponent(order.reference)}`} className="sheet block p-5 hover:border-[var(--forest)] sm:p-6">
    <div className="flex items-start justify-between gap-4">
      <div><div className="brand-type text-2xl tabular-nums">{formatCurrency(order.totalAmount)}</div><div className="mt-1 text-sm text-[var(--ink-soft)]">Ordered {formatDateTime(order.createdAt)}</div></div>
      <StatusBadge status={order.status} />
    </div>
    <div className="mt-6"><OrderProgress status={order.status} /></div>
    <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2 text-sm"><span className="text-[var(--ink-soft)]">{order.reference}</span><span className={`font-semibold ${needsPayment ? "text-[var(--terracotta-deep)]" : "text-[var(--forest)]"}`}>{needsPayment ? "Make payment" : "Track order"}</span></div>
  </Link>;
}

function CatalogueIndex({ hasOpenOrders }: { hasOpenOrders: boolean }) {
  const [sections, setSections] = useState<CatalogueSection[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    await Promise.resolve();
    setError(null);
    try {
      setSections(groupCatalogue(await loadCatalogue()));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The catalogue could not be loaded.");
    }
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  return <section aria-labelledby="catalogue-index">
    <h2 id="catalogue-index" className="mb-5 text-2xl">{hasOpenOrders ? "Order something else" : "What does your kitchen need?"}</h2>
    {error ? <ErrorState message={error} onRetry={() => void load()} /> : !sections ? <LoadingState label="Loading the catalogue" /> : sections.length === 0 ? <p className="text-[var(--ink-soft)]">Nothing is available to order right now. Contact Ikore to check when stock is back.</p> : <ul className="grid gap-x-10 border-t-2 border-[var(--forest)] sm:grid-cols-2 lg:grid-cols-3">
      {sections.map((section) => <li key={section.categoryId} className="min-w-0 border-b border-[var(--line-strong)]">
        <Link href={`/procure?category=${section.categoryId}`} className="group block py-5">
          <span className="brand-type flex items-baseline justify-between gap-4 text-2xl leading-tight group-hover:text-[var(--forest)]">{section.categoryName}<span className="text-base tabular-nums text-[var(--ink-soft)]">{section.products.length}<span className="sr-only"> items</span></span></span>
          <span className="mt-1 block truncate text-[0.9375rem] text-[var(--ink-soft)]">{section.products.slice(0, 5).map((product) => product.name).join(", ")}</span>
        </Link>
      </li>)}
    </ul>}
  </section>;
}
