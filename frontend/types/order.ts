export interface OrderLineRequest {
  productId: number;
  colorId: number;
  sizeId: number;
  designId: number;
  quantity: number;
}

export interface OrderItem {
  productId: number;
  productName: string;
  colorName: string;
  sizeName: string;
  designName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  subtotal: number;
  shipping: number;
  total: number;
  items: OrderItem[];
}
