import { useState } from "react";
import {
  useAddBagItemMutation,
  type BagLine,
} from "../api/shopByBagApi";
import type { ProductDetail } from "../api/shopByProductDetailApi";
import {
  createGuestBagLineId,
} from "../utils/productOptions";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  replaceBag,
  selectBagState,
  setPersistenceError,
  upsertBagLine,
} from "../store/bagSlice";
import {
  selectAccessToken,
  selectAuthUser,
} from "../store/authSlice";
import { writeBagLines } from "../store/bagPersistence";

export type AddProductResult =
  | { success: true; alreadyAdded: boolean }
  | { success: false; message: string };

function getErrorMessage(error: unknown): string {
  if (typeof error !== "object" || error === null || !("data" in error)) {
    return "Unable to add this item to your bag. Please try again.";
  }

  const data = error.data;
  if (typeof data !== "object" || data === null) {
    return "Unable to add this item to your bag. Please try again.";
  }

  if ("error" in data && typeof data.error === "object" && data.error !== null) {
    const bodyError = data.error;
    if ("message" in bodyError && typeof bodyError.message === "string") {
      return bodyError.message;
    }
  }

  if ("message" in data && typeof data.message === "string") {
    return data.message;
  }

  return "Unable to add this item to your bag. Please try again.";
}

function hasSameOptions(
  line: BagLine,
  productId: string,
  selectedColour?: string,
  selectedSize?: string,
): boolean {
  return (
    line.productId === productId &&
    line.selectedColour === selectedColour &&
    line.selectedSize === selectedSize
  );
}

function getStorageErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Unable to save the bag on this device.";
}

export function useBag() {
  const dispatch = useAppDispatch();
  const bag = useAppSelector(selectBagState);
  const accessToken = useAppSelector(selectAccessToken);
  const user = useAppSelector(selectAuthUser);
  const [addBagItem, mutation] = useAddBagItemMutation();
  const [isLocallyAdding, setIsLocallyAdding] = useState(false);
  const ownerId = accessToken !== null && user !== null ? user.userId : null;
  const isReady = bag.isHydrated && bag.ownerId === ownerId;

  const addProduct = async (
    product: ProductDetail,
    selectedColour?: string,
    selectedSize?: string,
  ): Promise<AddProductResult> => {
    if (accessToken !== null && user === null) {
      return {
        success: false,
        message: "Your sign-in session is incomplete. Please sign in again.",
      };
    }

    if (!isReady) {
      return {
        success: false,
        message: "Your bag is still loading. Please try again.",
      };
    }

    const currentItems = bag.ownerId === ownerId ? bag.items : [];
    const alreadyAdded = currentItems.some((line) =>
      hasSameOptions(line, product.id, selectedColour, selectedSize),
    );

    if (ownerId !== null) {
      try {
        const line = await addBagItem({
          productId: product.id,
          ...(selectedColour === undefined
            ? {}
            : { selectedColour }),
          ...(selectedSize === undefined ? {} : { selectedSize }),
        }).unwrap();
        const nextItems = currentItems.some((item) => item.id === line.id)
          ? currentItems.map((item) => (item.id === line.id ? line : item))
          : [...currentItems, line];

        dispatch(upsertBagLine({ ownerId, line }));
        try {
          writeBagLines(ownerId, nextItems);
          dispatch(setPersistenceError(null));
        } catch (error) {
          dispatch(setPersistenceError(getStorageErrorMessage(error)));
        }

        return { success: true, alreadyAdded };
      } catch (error) {
        return { success: false, message: getErrorMessage(error) };
      }
    }

    setIsLocallyAdding(true);
    try {
      const id = createGuestBagLineId(
        product.id,
        selectedColour,
        selectedSize,
      );
      const existingLine = currentItems.find((item) => item.id === id);
      const line: BagLine = existingLine
        ? { ...existingLine, quantity: existingLine.quantity + 1 }
        : {
            id,
            productId: product.id,
            name: product.name,
            image: product.image,
            price: product.price,
            currency: product.currency,
            ...(selectedColour === undefined ? {} : { selectedColour }),
            ...(selectedSize === undefined ? {} : { selectedSize }),
            quantity: 1,
            addedAt: new Date().toISOString(),
          };
      const nextItems = existingLine
        ? currentItems.map((item) => (item.id === id ? line : item))
        : [...currentItems, line];

      writeBagLines(null, nextItems);
      dispatch(replaceBag({ ownerId: null, items: nextItems }));
      return { success: true, alreadyAdded: Boolean(existingLine) };
    } catch (error) {
      const message = getStorageErrorMessage(error);
      dispatch(setPersistenceError(message));
      return { success: false, message };
    } finally {
      setIsLocallyAdding(false);
    }
  };

  return {
    addProduct,
    isAdding: isLocallyAdding || mutation.isLoading,
    isReady,
  };
}
