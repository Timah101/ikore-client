import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { OrderList } from "@/features/orders/order-list";

export default function OrdersPage() {
  return <><PageHeader title="Orders" actions={<Link href="/procure" className="button button-primary">Start an order</Link>} /><OrderList /></>;
}
