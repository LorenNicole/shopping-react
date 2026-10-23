import { createSlice } from "@reduxjs/toolkit";

export type OrderStatus = "idle" | "pending" | "succeeded" | "failed";

export interface OrderState {
  status: OrderStatus;
  error: string | null;
}

const initialState: OrderState = {
  status: "idle",
  error: null,
};

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {},
});

export default orderSlice.reducer;
