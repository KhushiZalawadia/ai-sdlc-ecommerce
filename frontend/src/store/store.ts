import { configureStore } from "@reduxjs/toolkit";
import { authApi } from "../api/authApi";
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
    [authApi.reducerPath]: authApi.reducer,
    [shopByBagApi.reducerPath]: shopByBagApi.reducer,
    [shopByCategoryApi.reducerPath]: shopByCategoryApi.reducer,
    [shopByProductApi.reducerPath]: shopByProductApi.reducer,
    [shopByProductDetailApi.reducerPath]: shopByProductDetailApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      shopByBagApi.middleware,
      shopByCategoryApi.middleware,
      shopByProductApi.middleware,
      shopByProductDetailApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
