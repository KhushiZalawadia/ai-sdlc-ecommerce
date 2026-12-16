import type { BaseQueryApi, BaseQueryFn } from "@reduxjs/toolkit/query";
import axios, { type AxiosRequestConfig } from "axios";
import axiosClient from "./axiosClient";

export interface AxiosBaseQueryArgs {
  url: string;
  method?: AxiosRequestConfig["method"];
  data?: AxiosRequestConfig["data"];
  params?: AxiosRequestConfig["params"];
}

export interface AxiosBaseQueryError {
  status: number | "FETCH_ERROR";
  data: unknown;
}

function getAccessToken(state: unknown): string | undefined {
  if (typeof state !== "object" || state === null || !("auth" in state)) {
    return undefined;
  }

  const auth = state.auth;
  if (
    typeof auth !== "object" ||
    auth === null ||
    !("accessToken" in auth)
  ) {
    return undefined;
  }

  return typeof auth.accessToken === "string"
    ? auth.accessToken
    : undefined;
}

const axiosBaseQuery: BaseQueryFn<
  AxiosBaseQueryArgs,
  unknown,
  AxiosBaseQueryError
> = async ({ url, method = "get", data, params }, api: BaseQueryApi) => {
  try {
    const token = getAccessToken(api.getState());
    const response = await axiosClient.request({
      url,
      method,
      data,
      params,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    return { data: response.data };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return {
        error: {
          status: error.response?.status ?? "FETCH_ERROR",
          data: error.response?.data ?? error.message,
        },
      };
    }

    throw error;
  }
};

export default axiosBaseQuery;
