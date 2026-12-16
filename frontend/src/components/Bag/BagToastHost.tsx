import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  dismissBagToast,
  selectBagState,
} from "../../store/bagSlice";
import "./BagToastHost.scss";

function BagToastHost() {
  const dispatch = useAppDispatch();
  const toast = useAppSelector(selectBagState).toast;

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timerId = window.setTimeout(() => {
      dispatch(dismissBagToast(toast.id));
    }, 3000);

    return () => window.clearTimeout(timerId);
  }, [dispatch, toast]);

  if (!toast) {
    return null;
  }

  return (
    <div className="bag-toast" role="status" aria-live="polite">
      {toast.message}
    </div>
  );
}

export default BagToastHost;
