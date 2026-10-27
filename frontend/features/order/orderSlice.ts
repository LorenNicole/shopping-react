import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { RootState } from "@/lib/store";
import type { Order, OrderLineRequest } from "@/types/order";

export type OrderStatus = "idle" | "pending" | "succeeded" | "failed";

export interface OrderState {
  status: OrderStatus;
  error: string | null;
}

const initialState: OrderState = {
  status: "idle",
  error: null,
};

const placeOrderFailed = "The order could not be placed.";

export const submitOrder = createAsyncThunk<
  Order,
  OrderLineRequest[],
  { rejectValue: string }
>("order/submitOrder", async (items, { rejectWithValue }) => {
  let response: Response;
  try {
    response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
  } catch {
    return rejectWithValue(placeOrderFailed);
  }

  if (response.ok) {
    return (await response.json()) as Order;
  }

  return rejectWithValue(await problemMessage(response));
});

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(submitOrder.pending, (state) => {
        state.status = "pending";
        state.error = null;
      })
      .addCase(submitOrder.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(submitOrder.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? placeOrderFailed;
      });
  },
});

export const selectOrderStatus = (state: RootState) => state.order.status;
export const selectOrderError = (state: RootState) => state.order.error;

export default orderSlice.reducer;

async function problemMessage(response: Response): Promise<string> {
  try {
    const problem = (await response.json()) as {
      title?: string;
      detail?: string;
      errors?: Record<string, string | string[]>;
    };
    const messages = Object.values(problem.errors ?? {})
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .filter((message) => message.length > 0);

    if (messages.length > 0) {
      return messages.join(" ");
    }

    return problem.detail || problem.title || placeOrderFailed;
  } catch {
    return placeOrderFailed;
  }
}
