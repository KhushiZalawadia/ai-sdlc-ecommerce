import { configureStore } from "@reduxjs/toolkit";
import { shopByCategoryApi } from "../api/shopByCategoryApi";
import { shopByProductApi } from "../api/shopByProductApi";
import { shopByProductDetailApi } from "../api/shopByProductDetailApi";

export const store = configureStore({
  reducer: {
    [shopByCategoryApi.reducerPath]: shopByCategoryApi.reducer,
    [shopByProductApi.reducerPath]: shopByProductApi.reducer,
    [shopByProductDetailApi.reducerPath]: shopByProductDetailApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      shopByCategoryApi.middleware,
      shopByProductApi.middleware,
      shopByProductDetailApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
