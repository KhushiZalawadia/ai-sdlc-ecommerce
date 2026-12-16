import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { LoginResponse } from "../api/authApi";
import { readStoredAuthUser } from "./authPersistence";

export type AuthUser = LoginResponse;

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
}

const initialState: AuthState = {
  accessToken: null,
  user: readStoredAuthUser(),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthUser(state, action: PayloadAction<AuthUser>) {
      state.accessToken = null;
      state.user = action.payload;
    },
    clearAuthUser(state) {
      state.accessToken = null;
      state.user = null;
    },
  },
});

export const { setAuthUser, clearAuthUser } = authSlice.actions;
export const selectAccessToken = (state: { auth: AuthState }) =>
  state.auth.accessToken;
export const selectAuthUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) =>
  state.auth.user !== null;

export default authSlice.reducer;
