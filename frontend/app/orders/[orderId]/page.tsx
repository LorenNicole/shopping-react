import { notFound } from "next/navigation";
import { OrderConfirmation } from "@/components/order/OrderConfirmation";
import { getOrder } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const id = Number(orderId);
  if (!Number.isInteger(id) || id < 1) {
    notFound();
  }

  const order = await getOrder(id);
  if (!order) {
    notFound();
  }

  return <OrderConfirmation order={order} />;
}
