import { ShoppingCart } from "@/components/cart/ShoppingCart";
import { getProduct, getProductOptions } from "@/lib/api";

const productId = 1;

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const [product, options] = await Promise.all([
    getProduct(productId),
    getProductOptions(productId),
  ]);

  return (
    <section>
      <h1>Cart</h1>
      <ShoppingCart product={product} options={options} />
    </section>
  );
}
