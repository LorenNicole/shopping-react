"use client";

import { CartItem, type PricedCartLine } from "@/components/cart/CartItem";
import { OrderSummary } from "@/components/cart/OrderSummary";
import { removeFromCart, selectCartItems, updateCartQuantity } from "@/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { lineTotal, unitPrice } from "@/lib/pricing";
import type { ProductOptions, ProductSummary } from "@/types/catalog";

type ShoppingCartProps = {
  product: ProductSummary;
  options: ProductOptions;
};

export function ShoppingCart({ product, options }: ShoppingCartProps) {
  const items = useAppSelector(selectCartItems);
  const dispatch = useAppDispatch();
  const lines = items
    .filter((item) => item.productId === product.id)
    .map((item) => priceLine(item, product, options));
  const subtotal = roundMoney(lines.reduce((sum, line) => sum + line.lineTotal, 0));
  const shipping = subtotal > 0 ? options.shippingFlatRate : 0;
  const total = roundMoney(subtotal + shipping);

  return (
    <div className="shopping-cart">
      {lines.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <ul className="cart-lines">
          {lines.map((line) => (
            <CartItem
              key={line.key}
              line={line}
              min={1}
              max={options.maxQuantity}
              onQuantityChange={(quantity) => {
                dispatch(
                  updateCartQuantity({
                    key: line.key,
                    quantity,
                    maxQuantity: options.maxQuantity,
                  }),
                );
              }}
              onRemove={() => dispatch(removeFromCart(line.key))}
            />
          ))}
        </ul>
      )}
      <OrderSummary subtotal={subtotal} shipping={shipping} total={total} />
    </div>
  );
}

function priceLine(
  item: {
    key: string;
    colorId: number;
    sizeId: number;
    designId: number;
    quantity: number;
  },
  product: ProductSummary,
  options: ProductOptions,
): PricedCartLine {
  const color = options.colors.find((option) => option.id === item.colorId);
  const size = options.sizes.find((option) => option.id === item.sizeId);
  const design = options.designs.find((option) => option.id === item.designId);
  const price = unitPrice(product.basePrice, options.adjustments, {
    colorId: item.colorId,
    sizeId: item.sizeId,
    designId: item.designId,
  });

  return {
    key: item.key,
    productName: product.name,
    colorName: color?.name ?? "Unknown color",
    sizeName: size?.name ?? "Unknown size",
    designName: design?.name ?? "Unknown artwork",
    quantity: item.quantity,
    unitPrice: price,
    lineTotal: lineTotal(price, item.quantity),
  };
}

function roundMoney(amount: number): number {
  const sign = amount < 0 ? -1 : 1;
  return (sign * Math.round(Math.abs(amount) * 100)) / 100;
}
