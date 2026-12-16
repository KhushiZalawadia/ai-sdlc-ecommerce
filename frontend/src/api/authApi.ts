import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "./axiosBaseQuery";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  userId: string;
  name: string;
  email: string;
}

const guidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const responseKeys = ["userId", "name", "email"];

export function isLoginResponse(value: unknown): value is LoginResponse {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const response = value as Record<string, unknown>;
  return (
    Object.keys(response).length === responseKeys.length &&
    responseKeys.every((key) => Object.prototype.hasOwnProperty.call(response, key)) &&
    typeof response.userId === "string" &&
    guidPattern.test(response.userId) &&
    typeof response.name === "string" &&
    response.name.trim().length > 0 &&
    typeof response.email === "string" &&
    emailPattern.test(response.email)
  );
}

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: axiosBaseQuery,
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: "/api/v1/auth/login",
        method: "post",
        data: credentials,
      }),
      transformResponse: (response: unknown) => {
        if (!isLoginResponse(response)) {
          throw new Error("Login API returned an invalid user response.");
        }

        return response;
      },
    }),
  }),
});

export const { useLoginMutation } = authApi;
