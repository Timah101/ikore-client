import type { OrderStatus } from "@/types/api";

const stages = ["Payment", "Buying", "On the way", "Received"] as const;
const completedStages: Partial<Record<OrderStatus, number>> = {
  PAID: 1,
  PROCUREMENT_IN_PROGRESS: 1,
  OUT_FOR_DELIVERY: 2,
  DELIVERED: 4,
  COMPLETED: 4,
};

export function OrderProgress({ status }: { status: OrderStatus }) {
  const completed = completedStages[status] ?? 0;
  return <ol aria-label="Order progress" className="grid grid-cols-4 gap-1.5">
    {stages.map((stage, index) => {
      const done = index < completed;
      const current = index === completed;
      return <li key={stage} aria-current={current ? "step" : undefined}>
        <div className={`h-1.5 rounded-full ${done ? "bg-[var(--forest)]" : current ? "bg-[var(--sage)]" : "bg-[#e9e5da]"}`} />
        <span className={`mt-2 block text-[0.8125rem] ${done || current ? "font-semibold" : "text-[var(--ink-soft)]"}`}>{stage}<span className="sr-only">{done ? ", done" : current ? ", current step" : ", not started"}</span></span>
      </li>;
    })}
  </ol>;
}
