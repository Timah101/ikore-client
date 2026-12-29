import { humanizeStatus } from "@/lib/format";

const styles: Record<string, string> = {
  AWAITING_PAYMENT: "status-action",
  REJECTED: "status-action",
  PAYMENT_SUBMITTED: "status-progress",
  SUBMITTED: "status-progress",
  PAID: "status-progress",
  CONFIRMED: "status-progress",
  PROCUREMENT_IN_PROGRESS: "status-progress",
  SCHEDULED: "status-progress",
  OUT_FOR_DELIVERY: "status-progress",
  ACTIVE: "status-done",
  DELIVERED: "status-done",
  COMPLETED: "status-done",
  INACTIVE: "status-negative",
  FAILED: "status-negative",
  CANCELLED: "status-negative",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`status ${styles[status] ?? ""}`}>{humanizeStatus(status)}</span>;
}
