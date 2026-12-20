import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { getOrderByNumberApi, getOrdersApi, orderBurgerApi } from '@utils/burger-api';

import { clearConstructor } from './constructorSlice';
import { fetchFeeds } from './feedSlice';
import { logoutUser } from './userSlice';

import type { SerializedError } from '@reduxjs/toolkit';
import type { TOrder } from '@utils/types';

type TOrderState = {
  orders: TOrder[];
  userOrdersRequestId: string | null;
  currentOrder: TOrder | null;
  currentOrderRequestId: string | null;
  currentOrderError: SerializedError | null;
  orderModalData: TOrder | null;
  orderRequest: boolean;
  isLoading: boolean;
  error: SerializedError | null;
  createRequestId: string | null;
};

export const createOrder = createAsyncThunk<
  TOrder,
  string[],
  { state: { orders: TOrderState } }
>('orders/createOrder', async (ingredients, { dispatch, getState, requestId }) => {
  const response = await orderBurgerApi(ingredients);
  if (getState().orders.createRequestId === requestId) {
    dispatch(clearConstructor());
    void dispatch(fetchFeeds());
    void dispatch(fetchUserOrders());
  }
  return response.order;
});

export const fetchUserOrders = createAsyncThunk('orders/fetchUserOrders', async () => {
  const response = await getOrdersApi();
  return response;
});

export const fetchOrderByNumber = createAsyncThunk(
  'orders/fetchOrderByNumber',
  async (number: number) => {
    const response = await getOrderByNumberApi(number);
    return response.orders[0] ?? null;
  }
);

const initialState: TOrderState = {
  orders: [],
  userOrdersRequestId: null,
  currentOrder: null,
  currentOrderRequestId: null,
  currentOrderError: null,
  orderModalData: null,
  orderRequest: false,
  isLoading: false,
  error: null,
  createRequestId: null,
};

export const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearOrderModalData: (state) => {
      state.orderModalData = null;
    },
  },
  selectors: {
    selectUserOrders: (state) => state.orders,
    selectCurrentOrder: (state) => state.currentOrder,
    selectOrderModalData: (state) => state.orderModalData,
    selectOrderRequest: (state) => state.orderRequest,
    selectOrdersLoading: (state) => state.currentOrderRequestId !== null,
    selectOrdersError: (state) => state.currentOrderError,
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state, action) => {
        state.createRequestId = action.meta.requestId;
        state.orderRequest = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        if (state.createRequestId !== action.meta.requestId) return;
        state.createRequestId = null;
        state.orderRequest = false;
        state.orderModalData = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        if (state.createRequestId !== action.meta.requestId) return;
        state.createRequestId = null;
        state.orderRequest = false;
        state.error = action.error;
      })
      .addCase(fetchUserOrders.pending, (state, action) => {
        state.isLoading = true;
        state.userOrdersRequestId = action.meta.requestId;
        state.error = null;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        if (state.userOrdersRequestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.orders = action.payload;
        state.userOrdersRequestId = null;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        if (state.userOrdersRequestId !== action.meta.requestId) {
          return;
        }
        state.isLoading = false;
        state.userOrdersRequestId = null;
        state.error = action.error;
      })
      .addCase(fetchOrderByNumber.pending, (state, action) => {
        state.currentOrder = null;
        state.currentOrderRequestId = action.meta.requestId;
        state.currentOrderError = null;
      })
      .addCase(fetchOrderByNumber.fulfilled, (state, action) => {
        if (state.currentOrderRequestId !== action.meta.requestId) {
          return;
        }
        state.currentOrder = action.payload;
        state.currentOrderRequestId = null;
      })
      .addCase(fetchOrderByNumber.rejected, (state, action) => {
        if (state.currentOrderRequestId !== action.meta.requestId) {
          return;
        }
        state.currentOrderRequestId = null;
        state.currentOrderError = action.error;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.orders = [];
        state.userOrdersRequestId = null;
        state.currentOrder = null;
        state.currentOrderRequestId = null;
        state.currentOrderError = null;
        state.orderModalData = null;
        state.createRequestId = null;
        state.orderRequest = false;
        state.isLoading = false;
        state.error = null;
      });
  },
});

export const { clearOrderModalData } = orderSlice.actions;

export const {
  selectUserOrders,
  selectCurrentOrder,
  selectOrderModalData,
  selectOrderRequest,
  selectOrdersLoading,
  selectOrdersError,
} = orderSlice.selectors;
