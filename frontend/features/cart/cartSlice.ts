import { createSlice } from "@reduxjs/toolkit";
import type { RootState } from "@/lib/store";

export interface CartItem {
  key: string;
  productId: number;
  colorId: number;
  sizeId: number;
  designId: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {},
});

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce((count, item) => count + item.quantity, 0);

export default cartSlice.reducer;
