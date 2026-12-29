import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { OrderSummary } from "@/types/api";

export function OrderRows({ orders }: { orders: OrderSummary[] }) {
  return <ul className="sheet divide-y divide-[var(--line)] overflow-hidden">
    {orders.map((order) => <li key={order.reference}>
      <Link href={`/orders/${encodeURIComponent(order.reference)}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 px-5 py-4 hover:bg-[#f7f9f5] md:grid-cols-[13rem_minmax(0,1fr)_13rem_9rem]">
        <span className="min-w-0"><span className="block font-semibold">{formatDateTime(order.createdAt)}</span><span className="block truncate text-sm text-[var(--ink-soft)]">{order.reference}</span></span>
        <span className="hidden truncate text-[0.9375rem] text-[var(--ink-soft)] md:block">{order.deliveryAddress}</span>
        <span className="row-start-2 md:row-start-auto"><StatusBadge status={order.status} /></span>
        <span className="text-right text-lg font-semibold tabular-nums">{formatCurrency(order.totalAmount)}</span>
      </Link>
    </li>)}
  </ul>;
}
