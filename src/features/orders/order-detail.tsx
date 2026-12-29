"use client";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState, type ReactNode } from "react";
import { ErrorState, LoadingState, SuccessMessage } from "@/components/data-state";
import { StatusBadge } from "@/components/status-badge";
import { OrderProgress } from "@/features/orders/order-progress";
import { apiRequest } from "@/lib/api-client";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { BankDetails, OrderDetail } from "@/types/api";

const cancellable = new Set(["NEW", "AWAITING_PAYMENT", "PAYMENT_SUBMITTED", "PAID"]);
export function OrderDetailView({ reference, created }: { reference: string; created?: boolean }) { const [order, setOrder] = useState<OrderDetail | null>(null); const [bank, setBank] = useState<BankDetails | null>(null); const [error, setError] = useState<string | null>(null); const [success, setSuccess] = useState<string | null>(created ? "Order placed. Transfer the total to the account shown, then tell us you have paid." : null); const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { await Promise.resolve(); setError(null); try { const detail = await apiRequest<OrderDetail>(`orders/${encodeURIComponent(reference)}`); setOrder(detail); if (["PENDING", "REJECTED"].includes(detail.payment.status)) { try { setBank(await apiRequest<BankDetails>("payments/bank-details")); } catch (caught) { setError(caught instanceof Error ? caught.message : "Bank transfer instructions are unavailable."); } } } catch (caught) { setError(caught instanceof Error ? caught.message : "The order could not be loaded."); } }, [reference]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  async function cancelOrder() { if (!order || !window.confirm("Cancel this order? Paid orders will require a manual refund.")) return; setBusy(true); setError(null); setSuccess(null); try { setOrder(await apiRequest<OrderDetail>(`orders/${encodeURIComponent(reference)}/cancel`, { method: "POST" })); setSuccess("Order cancelled."); } catch (caught) { setError(caught instanceof Error ? caught.message : "The order could not be cancelled."); } finally { setBusy(false); } }
  async function submitPayment(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setError(null); setSuccess(null); const form = new FormData(event.currentTarget); try { setOrder(await apiRequest<OrderDetail>(`orders/${encodeURIComponent(reference)}/payment`, { method: "POST", body: JSON.stringify({ transferReference: form.get("transferReference") || null, paymentNote: form.get("paymentNote") || null, proofUrl: null }) })); setSuccess("Thank you. Ikore will confirm your payment."); } catch (caught) { setError(caught instanceof Error ? caught.message : "Payment could not be submitted."); } finally { setBusy(false); } }
  if (!order && !error) return <LoadingState label="Loading order" />; if (!order) return <ErrorState message={error ?? "The order could not be loaded."} onRetry={() => void load()} />;
  const payable = ["PENDING", "REJECTED"].includes(order.payment.status) && cancellable.has(order.status);
  return <div className="space-y-8">
    <div>
      <Link href="/orders" className="text-link">Back to orders</Link>
      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div><h1 className="text-4xl leading-tight tabular-nums sm:text-[2.75rem]">{formatCurrency(order.totalAmount)}</h1><p className="mt-1.5 text-[var(--ink-soft)]">Order {order.reference}, placed {formatDateTime(order.createdAt)}</p></div>
        <div className="flex flex-wrap items-center gap-3"><StatusBadge status={order.status} />{cancellable.has(order.status) ? <button className="button button-danger" disabled={busy} onClick={() => void cancelOrder()}>{busy ? "Updating" : "Cancel order"}</button> : null}</div>
      </div>
    </div>
    {error ? <ErrorState message={error} /> : null}
    <SuccessMessage message={success} />
    {order.status === "CANCELLED" || order.status === "REFUND_PENDING" ? <div className="notice notice-error">This order was cancelled and will not be delivered.</div> : <OrderProgress status={order.status} />}
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
      <section aria-labelledby="order-payment" className="sheet p-5 sm:p-7 lg:col-start-2 lg:row-start-1">
        <div className="flex items-center justify-between gap-3"><h2 id="order-payment" className="text-xl">Payment</h2><StatusBadge status={order.payment.status} /></div>
        {payable ? <PaymentForm amount={order.payment.amount} bank={bank} busy={busy} onSubmit={submitPayment} /> : <dl className="mt-3 divide-y divide-[var(--line)]"><DetailLine label="Amount">{formatCurrency(order.payment.amount)}</DetailLine>{order.payment.transferReference ? <DetailLine label="Reference">{order.payment.transferReference}</DetailLine> : null}{order.payment.submittedAt ? <DetailLine label="Sent">{formatDateTime(order.payment.submittedAt)}</DetailLine> : null}{order.payment.paymentNote ? <DetailLine label="Note">{order.payment.paymentNote}</DetailLine> : null}</dl>}
      </section>
      <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-1">
        <section aria-labelledby="order-items" className="sheet p-5 sm:p-7">
          <h2 id="order-items" className="text-xl">Items</h2>
          <ul className="mt-3 divide-y divide-[var(--line)]">{order.items.map((item) => <li key={item.itemId} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 py-3.5"><span className="font-medium">{item.itemName}</span><span className="text-right font-semibold tabular-nums">{formatCurrency(item.totalPrice)}</span><span className="text-sm text-[var(--ink-soft)]">{item.quantity} × {item.unit} at {formatCurrency(item.unitPrice)}</span></li>)}</ul>
          <div className="mt-2 flex items-baseline justify-between border-t-2 border-[var(--ink)] pt-4"><span className="font-semibold">Total</span><span className="text-xl font-bold tabular-nums">{formatCurrency(order.totalAmount)}</span></div>
        </section>
        <section aria-labelledby="order-delivery" className="sheet p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3"><h2 id="order-delivery" className="text-xl">Delivery</h2><StatusBadge status={order.delivery.status} /></div>
          <dl className="mt-3 divide-y divide-[var(--line)]"><DetailLine label="Address">{order.delivery.deliveryAddress}</DetailLine><DetailLine label="Scheduled for">{order.delivery.scheduledDate || "Not scheduled yet"}</DetailLine>{order.delivery.deliveredAt ? <DetailLine label="Delivered">{formatDateTime(order.delivery.deliveredAt)}</DetailLine> : null}{order.delivery.notes ? <DetailLine label="Delivery note">{order.delivery.notes}</DetailLine> : null}{order.notes ? <DetailLine label="Your note">{order.notes}</DetailLine> : null}</dl>
        </section>
      </div>
    </div>
  </div>;
}

function PaymentForm({ amount, bank, busy, onSubmit }: { amount: number; bank: BankDetails | null; busy: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  if (!bank) return <p className="mt-3 leading-7 text-[var(--ink-soft)]">Bank details are not available. Contact Ikore before you transfer.</p>;
  return <>
    <div className="mt-4 rounded-md bg-[var(--forest-deep)] p-5 text-white">
      <p className="text-white/80">Transfer {formatCurrency(amount)} to</p>
      <p className="brand-type mt-2 text-3xl tabular-nums">{bank.accountNumber}</p>
      <p className="mt-1.5 font-medium">{bank.accountName}</p>
      <p className="text-white/80">{bank.bankName}</p>
    </div>
    <form className="mt-6 space-y-4" onSubmit={onSubmit}>
      <label className="block"><span className="field-label">Transfer reference <span className="field-hint">(optional)</span></span><input className="input" name="transferReference" maxLength={200} /></label>
      <label className="block"><span className="field-label">Note <span className="field-hint">(optional)</span></span><textarea className="input min-h-16 resize-y" name="paymentNote" maxLength={1000} /></label>
      <button className="button button-primary w-full" disabled={busy}>{busy ? "Sending" : "I have paid"}</button>
      <p className="text-sm leading-6 text-[var(--ink-soft)]">Ikore checks the transfer before buying starts.</p>
    </form>
  </>;
}

function DetailLine({ label, children }: { label: string; children: ReactNode }) {
  return <div className="grid gap-0.5 py-3 sm:grid-cols-[8rem_1fr]"><dt className="text-[var(--ink-soft)]">{label}</dt><dd className="min-w-0 break-words font-medium">{children}</dd></div>;
}
