export function cartKey(
  productId: number,
  colorId: number,
  sizeId: number,
  designId: number,
): string {
  return `${productId}-${colorId}-${sizeId}-${designId}`;
}
