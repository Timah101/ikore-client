import { PageHeader } from "@/components/page-header";
import { OrderList } from "@/features/orders/order-list";

export default function HistoryPage() {
  return <><PageHeader title="History" description="Orders you have received or cancelled, at the prices you paid." /><OrderList history /></>;
}
