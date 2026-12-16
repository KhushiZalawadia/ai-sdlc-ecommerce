import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "./axiosBaseQuery";

export interface ShopCategory {
  id: string;
  name: string;
  image: string;
  discount?: string;
}

function isShopCategory(value: unknown): value is ShopCategory {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "image" in value &&
    typeof value.image === "string" &&
    (!("discount" in value) || typeof value.discount === "string")
  );
}

function isShopCategoryList(value: unknown): value is ShopCategory[] {
  return Array.isArray(value) && value.every(isShopCategory);
}

export const shopByCategoryApi = createApi({
  reducerPath: "shopByCategoryApi",
  baseQuery: axiosBaseQuery,
  endpoints: (builder) => ({
    getCategories: builder.query<ShopCategory[], void>({
      query: () => ({
        url: "/api/v1/categories",
        method: "get",
      }),
      transformResponse: (response: unknown) => {
        if (!isShopCategoryList(response)) {
          throw new Error("Category API returned an invalid response.");
        }

        return response;
      },
    }),
  }),
});

export const { useGetCategoriesQuery } = shopByCategoryApi;
