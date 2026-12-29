"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/data-state";
import { Pagination } from "@/components/pagination";
import { OrderRows } from "@/features/orders/order-rows";
import { apiRequest } from "@/lib/api-client";
import type { OrderSummary, PageResponse } from "@/types/api";

export function OrderList({ history = false }: { history?: boolean }) {
  const [data, setData] = useState<PageResponse<OrderSummary> | null>(null);
  const [page, setPage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    await Promise.resolve();
    setError(null);
    try {
      const status = history ? "&status=COMPLETED&status=CANCELLED" : "";
      setData(await apiRequest<PageResponse<OrderSummary>>(`orders?page=${page}&size=20${status}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Orders could not be loaded.");
    }
  }, [history, page]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!data) return <LoadingState label={history ? "Loading history" : "Loading orders"} />;
  if (!data.content.length) {
    return history
      ? <EmptyState title="No past orders" message="Orders you have received or cancelled are kept here, with the prices you paid." />
      : <EmptyState title="No orders yet" message="Pick what you need from the catalogue and place your first order." action={<Link href="/procure" className="button button-primary">Start an order</Link>} />;
  }
  return <><OrderRows orders={data.content} /><Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} /></>;
}
