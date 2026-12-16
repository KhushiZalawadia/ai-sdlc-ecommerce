import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "./axiosBaseQuery";

export interface BagLine {
  id: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  currency: string;
  selectedColour?: string;
  selectedSize?: string;
  quantity: number;
  addedAt: string;
}

export interface BagResponse {
  items: BagLine[];
  itemCount: number;
  totalPrice: number;
  currency: string;
}

export interface AddBagItemRequest {
  productId: string;
  selectedColour?: string;
  selectedSize?: string;
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === "string";
}

function isBagLine(value: unknown): value is BagLine {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const line = value as Record<string, unknown>;
  return (
    typeof line.id === "string" &&
    typeof line.productId === "string" &&
    typeof line.name === "string" &&
    typeof line.image === "string" &&
    typeof line.price === "number" &&
    Number.isFinite(line.price) &&
    typeof line.currency === "string" &&
    isOptionalString(line.selectedColour) &&
    isOptionalString(line.selectedSize) &&
    Number.isInteger(line.quantity) &&
    typeof line.addedAt === "string"
  );
}

function isBagResponse(value: unknown): value is BagResponse {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const response = value as Record<string, unknown>;
  return (
    Array.isArray(response.items) &&
    response.items.every(isBagLine) &&
    Number.isInteger(response.itemCount) &&
    typeof response.totalPrice === "number" &&
    Number.isFinite(response.totalPrice) &&
    typeof response.currency === "string"
  );
}

export const shopByBagApi = createApi({
  reducerPath: "shopByBagApi",
  baseQuery: axiosBaseQuery,
  tagTypes: ["Bag"],
  endpoints: (builder) => ({
    getBag: builder.query<BagResponse, string>({
      query: () => ({
        url: "/api/v1/bag",
        method: "get",
      }),
      providesTags: ["Bag"],
      transformResponse: (response: unknown) => {
        if (!isBagResponse(response)) {
          throw new Error("Bag API returned an invalid response.");
        }

        return response;
      },
    }),
    addBagItem: builder.mutation<BagLine, AddBagItemRequest>({
      query: (body) => ({
        url: "/api/v1/bag/items",
        method: "post",
        data: body,
      }),
      invalidatesTags: ["Bag"],
      transformResponse: (response: unknown) => {
        if (!isBagLine(response)) {
          throw new Error("Bag API returned an invalid line.");
        }

        return response;
      },
    }),
  }),
});

export const { useGetBagQuery, useAddBagItemMutation } = shopByBagApi;

export { isBagLine, isBagResponse };
