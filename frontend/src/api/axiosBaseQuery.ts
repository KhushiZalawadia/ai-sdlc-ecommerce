import type { BaseQueryFn } from "@reduxjs/toolkit/query";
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

const axiosBaseQuery: BaseQueryFn<
  AxiosBaseQueryArgs,
  unknown,
  AxiosBaseQueryError
> = async ({ url, method = "get", data, params }) => {
  try {
    const response = await axiosClient.request({
      url,
      method,
      data,
      params,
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
