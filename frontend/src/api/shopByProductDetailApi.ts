import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "./axiosBaseQuery";

export interface ProductDetail {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  description: string;
  image: string;
  price: number;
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

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === "string";
}

function isOptionalNumber(value: unknown): boolean {
  return value === undefined || (typeof value === "number" && Number.isFinite(value));
}

function isOptionalStringArray(value: unknown): boolean {
  return value === undefined ||
    (Array.isArray(value) && value.every((item) => typeof item === "string"));
}

function isProductDetail(value: unknown): value is ProductDetail {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const product = value as Record<string, unknown>;
  return (
    typeof product.id === "string" &&
    typeof product.categoryId === "string" &&
    typeof product.categoryName === "string" &&
    typeof product.name === "string" &&
    typeof product.description === "string" &&
    typeof product.image === "string" &&
    typeof product.price === "number" &&
    Number.isFinite(product.price) &&
    typeof product.currency === "string" &&
    typeof product.inStock === "boolean" &&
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

export const shopByProductDetailApi = createApi({
  reducerPath: "shopByProductDetailApi",
  baseQuery: axiosBaseQuery,
  endpoints: (builder) => ({
    getProductDetail: builder.query<ProductDetail, string>({
      query: (productId) => ({
        url: `/api/v1/products/${encodeURIComponent(productId)}`,
        method: "get",
      }),
      transformResponse: (response: unknown) => {
        if (!isProductDetail(response)) {
          throw new Error("Product detail API returned an invalid response.");
        }

        return response;
      },
    }),
  }),
});

export const { useGetProductDetailQuery } = shopByProductDetailApi;
