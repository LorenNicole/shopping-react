export default async function OrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  return (
    <>
      <h1>Order</h1>
      <p>Confirmation for order {orderId}.</p>
    </>
  );
}
