import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { BagLine, BagResponse } from "../api/shopByBagApi";
import { readBagLines } from "./bagPersistence";

export interface BagState {
  items: BagLine[];
  itemCount: number;
  totalPrice: number;
  currency: string;
  toast: { id: number; message: string } | null;
  nextToastId: number;
  ownerId: string | null;
  isServerSynced: boolean;
  isHydrated: boolean;
  hydrationError: string | null;
  persistenceError: string | null;
}

interface HydratedBag {
  ownerId: string | null;
  items: BagLine[];
}

interface BagUpdate {
  ownerId: string | null;
  items: BagLine[];
}

interface BagLineUpdate {
  ownerId: string | null;
  line: BagLine;
}

interface ServerBagUpdate {
  ownerId: string;
  response: BagResponse;
}

const initialState: BagState = {
  items: [],
  itemCount: 0,
  totalPrice: 0,
  currency: "INR",
  toast: null,
  nextToastId: 1,
  ownerId: null,
  isServerSynced: false,
  isHydrated: false,
  hydrationError: null,
  persistenceError: null,
};

export const hydrateBagFromStorage = createAsyncThunk<
  HydratedBag,
  string | null,
  { rejectValue: string }
>("bag/hydrateFromStorage", async (ownerId, { rejectWithValue }) => {
  try {
    return { ownerId, items: readBagLines(ownerId) };
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "Unable to load the saved bag.";
    return rejectWithValue(message);
  }
});

function updateTotals(state: BagState): void {
  state.itemCount = state.items.reduce((total, item) => total + item.quantity, 0);
  state.totalPrice = state.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  state.currency = state.items[0]?.currency ?? "INR";
}

const bagSlice = createSlice({
  name: "bag",
  initialState,
  reducers: {
    replaceBag(state, action: PayloadAction<BagUpdate>) {
      state.ownerId = action.payload.ownerId;
      state.items = action.payload.items;
      state.isServerSynced = false;
      state.isHydrated = true;
      state.hydrationError = null;
      state.persistenceError = null;
      updateTotals(state);
    },
    replaceBagFromServer(state, action: PayloadAction<ServerBagUpdate>) {
      state.ownerId = action.payload.ownerId;
      state.items = action.payload.response.items;
      state.itemCount = action.payload.response.itemCount;
      state.totalPrice = action.payload.response.totalPrice;
      state.currency = action.payload.response.currency;
      state.isServerSynced = true;
      state.isHydrated = true;
      state.hydrationError = null;
      state.persistenceError = null;
    },
    upsertBagLine(state, action: PayloadAction<BagLineUpdate>) {
      state.ownerId = action.payload.ownerId;
      const currentIndex = state.items.findIndex(
        (item) => item.id === action.payload.line.id,
      );

      if (currentIndex === -1) {
        state.items.push(action.payload.line);
      } else {
        state.items[currentIndex] = action.payload.line;
      }

      state.isHydrated = true;
      state.isServerSynced = action.payload.ownerId !== null;
      state.hydrationError = null;
      state.persistenceError = null;
      updateTotals(state);
    },
    setPersistenceError(state, action: PayloadAction<string | null>) {
      state.persistenceError = action.payload;
    },
    showBagToast(state, action: PayloadAction<string>) {
      state.toast = {
        id: state.nextToastId,
        message: action.payload,
      };
      state.nextToastId += 1;
    },
    dismissBagToast(state, action: PayloadAction<number>) {
      if (state.toast?.id === action.payload) {
        state.toast = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateBagFromStorage.pending, (state, action) => {
        if (state.ownerId !== action.meta.arg) {
          state.items = [];
          state.itemCount = 0;
          state.totalPrice = 0;
          state.currency = "INR";
        }
        state.ownerId = action.meta.arg;
        state.isServerSynced = false;
        state.isHydrated = false;
        state.hydrationError = null;
      })
      .addCase(hydrateBagFromStorage.fulfilled, (state, action) => {
        if (
          state.ownerId !== action.payload.ownerId ||
          state.isServerSynced
        ) {
          return;
        }

        state.items = action.payload.items;
        state.isHydrated = true;
        state.hydrationError = null;
        updateTotals(state);
      })
      .addCase(hydrateBagFromStorage.rejected, (state, action) => {
        if (state.ownerId !== action.meta.arg) {
          return;
        }

        state.isHydrated = true;
        state.hydrationError =
          action.payload ?? action.error.message ?? "Unable to load the saved bag.";
      });
  },
});

export const {
  replaceBag,
  replaceBagFromServer,
  upsertBagLine,
  setPersistenceError,
  showBagToast,
  dismissBagToast,
} =
  bagSlice.actions;
export const selectBagState = (state: { bag: BagState }) => state.bag;
export const selectBagItemCount = (state: { bag: BagState }) =>
  state.bag.itemCount;
export const selectBagItems = (state: { bag: BagState }) => state.bag.items;
export const selectBagTotalPrice = (state: { bag: BagState }) =>
  state.bag.totalPrice;

export default bagSlice.reducer;
