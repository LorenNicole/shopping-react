import { ProductBuilder } from "@/components/product/ProductBuilder";
import { getProduct, getProductOptions } from "@/lib/api";

const productId = 1;

export const dynamic = "force-dynamic";

export default async function ProductPage() {
  const [product, options] = await Promise.all([
    getProduct(productId),
    getProductOptions(productId),
  ]);

  return <ProductBuilder product={product} options={options} />;
}
