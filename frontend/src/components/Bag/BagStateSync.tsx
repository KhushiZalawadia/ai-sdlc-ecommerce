import { useEffect } from "react";
import {
  useGetBagQuery,
  type BagResponse,
} from "../../api/shopByBagApi";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  hydrateBagFromStorage,
  replaceBagFromServer,
  selectBagState,
  setPersistenceError,
} from "../../store/bagSlice";
import {
  selectAccessToken,
  selectAuthUser,
} from "../../store/authSlice";
import { writeBagLines } from "../../store/bagPersistence";

function getStorageErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Unable to save the bag on this device.";
}

function BagStateSync() {
  const dispatch = useAppDispatch();
  const bag = useAppSelector(selectBagState);
  const accessToken = useAppSelector(selectAccessToken);
  const user = useAppSelector(selectAuthUser);
  const ownerId = accessToken !== null && user !== null ? user.id : null;
  const isReady = bag.isHydrated && bag.ownerId === ownerId;
  const shouldLoadServerBag =
    accessToken !== null && user !== null && isReady;
  const { currentData } = useGetBagQuery(user?.id ?? "", {
    skip: !shouldLoadServerBag,
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    void dispatch(hydrateBagFromStorage(ownerId));
  }, [dispatch, ownerId]);

  useEffect(() => {
    if (!currentData || user === null || accessToken === null) {
      return;
    }

    const response: BagResponse = currentData;
    dispatch(
      replaceBagFromServer({
        ownerId: user.id,
        response,
      }),
    );

    try {
      writeBagLines(user.id, response.items);
      dispatch(setPersistenceError(null));
    } catch (error) {
      dispatch(setPersistenceError(getStorageErrorMessage(error)));
    }
  }, [accessToken, currentData, dispatch, user]);

  return null;
}

export default BagStateSync;
