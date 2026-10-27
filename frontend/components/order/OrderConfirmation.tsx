import { formatUsd } from "@/lib/pricing";
import type { Order } from "@/types/order";

type OrderConfirmationProps = {
  order: Order;
};

export function OrderConfirmation({ order }: OrderConfirmationProps) {
  return (
    <section>
      <h1>Order {order.id}</h1>
      <p>This confirmation stays available while the API process is running.</p>
      <ul className="cart-lines">
        {order.items.map((item) => (
          <li
            key={`${item.productId}-${item.colorName}-${item.sizeName}-${item.designName}`}
            className="cart-line"
          >
            <p className="cart-line-name">{item.productName}</p>
            <p>
              {item.colorName}, {item.sizeName}, {item.designName}
            </p>
            <p>Quantity {item.quantity}</p>
            <p>
              {formatUsd(item.unitPrice)} each, line total {formatUsd(item.lineTotal)}
            </p>
          </li>
        ))}
      </ul>
      <section className="order-summary" aria-label="Order summary">
        <p>Subtotal {formatUsd(order.subtotal)}</p>
        <p>Shipping {formatUsd(order.shipping)}</p>
        <p>Total {formatUsd(order.total)}</p>
      </section>
    </section>
  );
}
