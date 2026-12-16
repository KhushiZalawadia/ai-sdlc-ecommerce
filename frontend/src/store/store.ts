import { configureStore } from "@reduxjs/toolkit";
import { shopByBagApi } from "../api/shopByBagApi";
import { shopByCategoryApi } from "../api/shopByCategoryApi";
import { shopByProductApi } from "../api/shopByProductApi";
import { shopByProductDetailApi } from "../api/shopByProductDetailApi";
import authReducer from "./authSlice";
import bagReducer from "./bagSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    bag: bagReducer,
    [shopByBagApi.reducerPath]: shopByBagApi.reducer,
    [shopByCategoryApi.reducerPath]: shopByCategoryApi.reducer,
    [shopByProductApi.reducerPath]: shopByProductApi.reducer,
    [shopByProductDetailApi.reducerPath]: shopByProductDetailApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      shopByBagApi.middleware,
      shopByCategoryApi.middleware,
      shopByProductApi.middleware,
      shopByProductDetailApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
