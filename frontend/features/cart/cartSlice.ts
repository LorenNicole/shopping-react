import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { submitOrder } from "@/features/order/orderSlice";
import { cartKey } from "@/lib/cartKey";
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

type AddToCartPayload = {
  productId: number;
  colorId: number;
  sizeId: number;
  designId: number;
  quantity: number;
  maxQuantity: number;
};

type UpdateCartQuantityPayload = {
  key: string;
  quantity: number;
  maxQuantity: number;
};

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<AddToCartPayload>) {
      const { productId, colorId, sizeId, designId, quantity, maxQuantity } = action.payload;
      const key = cartKey(productId, colorId, sizeId, designId);
      const addedQuantity = clamp(quantity, 1, maxQuantity);
      const existing = state.items.find((item) => item.key === key);

      if (existing) {
        existing.quantity = Math.min(maxQuantity, existing.quantity + addedQuantity);
        return;
      }

      state.items.push({
        key,
        productId,
        colorId,
        sizeId,
        designId,
        quantity: addedQuantity,
      });
    },
    updateCartQuantity(state, action: PayloadAction<UpdateCartQuantityPayload>) {
      const item = state.items.find((entry) => entry.key === action.payload.key);
      if (!item) {
        return;
      }

      item.quantity = clamp(action.payload.quantity, 1, action.payload.maxQuantity);
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.key !== action.payload);
    },
    clearCart(state) {
      emptyCart(state);
    },
  },
  extraReducers(builder) {
    builder.addCase(submitOrder.fulfilled, (state) => {
      emptyCart(state);
    });
  },
});

export const { addToCart, updateCartQuantity, removeFromCart, clearCart } = cartSlice.actions;

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce((count, item) => count + item.quantity, 0);

export default cartSlice.reducer;

function emptyCart(state: CartState) {
  state.items = [];
}

function clamp(quantity: number, min: number, max: number): number {
  const upper = Math.max(min, max);
  return Math.min(upper, Math.max(min, quantity));
}
