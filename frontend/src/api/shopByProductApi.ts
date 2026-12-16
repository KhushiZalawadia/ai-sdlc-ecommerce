import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "./axiosBaseQuery";

export interface Product {
  id: string;
  name: string;
  image: string;
  price?: number;
  compareAtPrice?: number;
  currency: string;
  discountText?: string;
  discountPercent?: number;
  inStock: boolean;
  rating?: number;
  reviewCount?: number;
  brand?: string;
  colors?: string[];
  sizes?: string[];
}

export interface ProductListResponse {
  categoryId: string;
  categoryName: string;
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: Product[];
}

export interface GetProductsArgs {
  categoryId: string;
  page?: number;
  pageSize?: number;
  sort?: "default" | "price_asc" | "price_desc" | "newest" | "popular";
  inStockOnly?: boolean;
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === "string";
}

function isOptionalNumber(value: unknown): boolean {
  return value === undefined || typeof value === "number";
}

function isOptionalStringArray(value: unknown): boolean {
  return value === undefined ||
    (Array.isArray(value) && value.every((item) => typeof item === "string"));
}

function isProduct(value: unknown): value is Product {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const product = value as Record<string, unknown>;
  return (
    typeof product.id === "string" &&
    typeof product.name === "string" &&
    typeof product.image === "string" &&
    typeof product.currency === "string" &&
    typeof product.inStock === "boolean" &&
    isOptionalNumber(product.price) &&
    isOptionalNumber(product.compareAtPrice) &&
    isOptionalString(product.discountText) &&
    isOptionalNumber(product.discountPercent) &&
    isOptionalNumber(product.rating) &&
    isOptionalNumber(product.reviewCount) &&
    isOptionalString(product.brand) &&
    isOptionalStringArray(product.colors) &&
    isOptionalStringArray(product.sizes)
  );
}

function isProductListResponse(value: unknown): value is ProductListResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;
  return (
    typeof response.categoryId === "string" &&
    typeof response.categoryName === "string" &&
    typeof response.page === "number" &&
    typeof response.pageSize === "number" &&
    typeof response.totalCount === "number" &&
    typeof response.totalPages === "number" &&
    Array.isArray(response.items) &&
    response.items.every(isProduct)
  );
}

export const shopByProductApi = createApi({
  reducerPath: "shopByProductApi",
  baseQuery: axiosBaseQuery,
  endpoints: (builder) => ({
    getProducts: builder.query<ProductListResponse, GetProductsArgs>({
      query: ({ categoryId, page = 1, pageSize = 20, sort = "default", inStockOnly = false }) => ({
        url: `/api/v1/categories/${categoryId}/products`,
        method: "get",
        params: { page, pageSize, sort, inStockOnly },
      }),
      transformResponse: (response: unknown) => {
        if (!isProductListResponse(response)) {
          throw new Error("Product API returned an invalid response.");
        }

        return response;
      },
    }),
  }),
});

export const { useGetProductsQuery } = shopByProductApi;
