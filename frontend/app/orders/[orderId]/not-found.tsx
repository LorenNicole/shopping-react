export default function OrderNotFound() {
  return (
    <section>
      <h1>Order not found</h1>
      <p>
        This order is not available. Orders last only until the API process stops, so a restart
        removes them.
      </p>
    </section>
  );
}
