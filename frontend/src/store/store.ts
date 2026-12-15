import { configureStore } from "@reduxjs/toolkit";
import { shopByCategoryApi } from "../api/shopByCategoryApi";

export const store = configureStore({
  reducer: {
    [shopByCategoryApi.reducerPath]: shopByCategoryApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(shopByCategoryApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
