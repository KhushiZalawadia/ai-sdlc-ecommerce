import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import { useCallback, useEffect, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { shopByBagApi, useGetBagQuery } from "../api/shopByBagApi";
import CheckoutBagItem from "../components/Bag/CheckoutBagItem";
import CheckoutStageBar from "../components/Bag/CheckoutStageBar";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  hydrateBagFromStorage,
  replaceBag,
  selectBagState,
  setPersistenceError,
  showBagToast,
} from "../store/bagSlice";
import {
  selectAccessToken,
  selectAuthUser,
} from "../store/authSlice";
import { writeBagLines } from "../store/bagPersistence";
import "./CheckoutPage.scss";

type BagRemovalAction = "remove" | "wishlist";

const PLATFORM_FEE_PLACEHOLDER = 23; // Visual reference only; not a fee rule.

function formatPrice(price: number, currency: string): string {
  const amount = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(price);

  return currency === "INR" ? `₹${amount}` : `${currency} ${amount}`;
}

function CheckoutPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const bag = useAppSelector(selectBagState);
  const accessToken = useAppSelector(selectAccessToken);
  const user = useAppSelector(selectAuthUser);
  const ownerId = accessToken !== null && user !== null ? user.userId : null;
  const isHydrating = !bag.isHydrated || bag.ownerId !== ownerId;
  const shouldLoadServerBag =
    accessToken !== null && user !== null && !isHydrating;
  const {
    currentData,
    isError: isServerError,
    isFetching,
    refetch,
  } = useGetBagQuery(user?.userId ?? "", {
    skip: !shouldLoadServerBag,
    refetchOnMountOrArgChange: true,
  });
  const items = currentData?.items ??
    (bag.ownerId === ownerId ? bag.items : []);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [mrpByLine, setMrpByLine] = useState<Record<string, number>>({});

  useEffect(() => {
    setSelectedIds(items.map((item) => item.id));
  }, [items]);

  const handlePriceDetailsLoaded = useCallback(
    (itemId: string, mrp: number) => {
      setMrpByLine((current) =>
        current[itemId] === mrp
          ? current
          : { ...current, [itemId]: mrp },
      );
    },
    [],
  );

  const selectedItems = items.filter((item) => selectedIds.includes(item.id));
  const allSelected = items.length > 0 && selectedItems.length === items.length;
  const someSelected = selectedItems.length > 0 && !allSelected;
  const currency =
    currentData?.currency ?? selectedItems[0]?.currency ?? items[0]?.currency ?? "INR";
  const totalMrp = selectedItems.reduce(
    (total, item) =>
      total + (mrpByLine[item.id] ?? item.price) * item.quantity,
    0,
  );
  const selectedTotal = selectedItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const discountOnMrp = Math.max(0, totalMrp - selectedTotal);
  const totalAmount =
    selectedTotal + (selectedItems.length > 0 ? PLATFORM_FEE_PLACEHOLDER : 0);
  const needsRetry = isServerError && currentData === undefined;

  const handleSelectAll = () => {
    setSelectedIds(allSelected ? [] : items.map((item) => item.id));
  };

  const removeBagItems = useCallback(
    (lineIds: string[], action: BagRemovalAction) => {
      const lineIdSet = new Set(lineIds);
      const remainingItems = items.filter((item) => !lineIdSet.has(item.id));
      if (remainingItems.length === items.length) {
        return;
      }

      dispatch(replaceBag({ ownerId, items: remainingItems }));
      setSelectedIds((current) =>
        current.filter((lineId) => !lineIdSet.has(lineId)),
      );

      if (accessToken !== null && user !== null) {
        dispatch(
          shopByBagApi.util.updateQueryData(
            "getBag",
            user.userId,
            (draft) => {
              draft.items = draft.items.filter(
                (item) => !lineIdSet.has(item.id),
              );
              draft.itemCount = draft.items.reduce(
                (total, item) => total + item.quantity,
                0,
              );
              draft.totalPrice = draft.items.reduce(
                (total, item) => total + item.price * item.quantity,
                0,
              );
              draft.currency = draft.items[0]?.currency ?? "INR";
            },
          ),
        );
      }

      let toastMessage =
        action === "wishlist"
          ? "Removed from checkout. Wishlist isn’t available yet."
          : "Removed from your bag.";
      if (ownerId !== null) {
        toastMessage +=
          " This change is local and may return after server sync.";
      }

      try {
        writeBagLines(ownerId, remainingItems);
        dispatch(setPersistenceError(null));
      } catch (error) {
        const message = error instanceof Error
          ? error.message
          : "Unable to save the updated bag on this device.";
        dispatch(setPersistenceError(message));
      }

      dispatch(showBagToast(toastMessage));
    },
    [accessToken, dispatch, items, ownerId, user],
  );

  const handleRetryHydration = () => {
    void dispatch(hydrateBagFromStorage(ownerId));
  };

  const pageHeader = (
    <Box component="header" className="checkout-page__topbar">
      <Link
        component={RouterLink}
        to="/"
        underline="none"
        color="inherit"
        className="checkout-page__logo kartly-header__logo"
        aria-label="Kartly home"
      >
        K
      </Link>
      <CheckoutStageBar />
      <Box className="checkout-page__topbar-spacer" aria-hidden="true" />
    </Box>
  );

  if (isHydrating || (shouldLoadServerBag && isFetching && !currentData)) {
    return (
      <Box component="main" className="checkout-page">
        {pageHeader}
        <Box className="checkout-page__state" aria-busy="true">
          <CircularProgress aria-label="Loading bag" />
          <Typography component="p">Loading your bag…</Typography>
        </Box>
      </Box>
    );
  }

  if (bag.hydrationError) {
    return (
      <Box component="main" className="checkout-page">
        {pageHeader}
        <Box className="checkout-page__state">
          <Alert severity="error">{bag.hydrationError}</Alert>
          <Button
            type="button"
            variant="contained"
            onClick={handleRetryHydration}
          >
            Retry
          </Button>
        </Box>
      </Box>
    );
  }

  if (accessToken !== null && user === null) {
    return (
      <Box component="main" className="checkout-page">
        {pageHeader}
        <Box className="checkout-page__state">
          <Alert severity="error">
            Your sign-in session is incomplete. Please sign in again.
          </Alert>
        </Box>
      </Box>
    );
  }

  return (
    <Box component="main" className="checkout-page">
      {pageHeader}
      {needsRetry && items.length === 0 ? (
        <Box className="checkout-page__state">
          <Alert severity="error">
            We couldn’t load your saved bag. Please try again.
          </Alert>
          <Button type="button" variant="contained" onClick={() => void refetch()}>
            Retry
          </Button>
        </Box>
      ) : items.length === 0 ? (
        <Box className="checkout-page__empty">
          <Typography component="h1" className="checkout-page__empty-title">
            Your bag is empty.
          </Typography>
          <Button
            component={RouterLink}
            to="/"
            variant="contained"
            className="checkout-page__primary-button"
          >
            Continue shopping
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2.5} className="checkout-page__layout">
          <Grid size={{ xs: 12, md: 8 }} className="checkout-page__main-column">
            {needsRetry ? (
              <Alert
                severity="error"
                className="checkout-page__notice"
                action={
                  <Button
                    color="inherit"
                    size="small"
                    onClick={() => void refetch()}
                  >
                    Retry
                  </Button>
                }
              >
                Couldn’t refresh your saved bag. Showing the device copy.
              </Alert>
            ) : null}
            {bag.persistenceError ? (
              <Alert severity="warning" className="checkout-page__notice">
                {bag.persistenceError}
              </Alert>
            ) : null}

            <Box className="checkout-page__delivery">
              <Typography component="h2">
                Check delivery time &amp; services
              </Typography>
              <Button
                type="button"
                variant="outlined"
                disabled
                title="PIN-code service is not available in this build"
                className="checkout-page__outline-button"
              >
                Enter PIN Code
              </Button>
            </Box>

            <Box className="checkout-page__selection-toolbar">
              <Box className="checkout-page__selected-count">
                <Checkbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  onChange={handleSelectAll}
                  inputProps={{ "aria-label": "Select all bag items" }}
                  className="checkout-page__select-all"
                />
                <Typography component="span">
                  {selectedItems.length}/{items.length} ITEMS SELECTED
                </Typography>
              </Box>
              <Button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={() =>
                  removeBagItems(
                    selectedItems.map((item) => item.id),
                    "remove",
                  )
                }
                className="checkout-page__toolbar-action"
              >
                Remove
              </Button>
              <Button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={() =>
                  removeBagItems(
                    selectedItems.map((item) => item.id),
                    "wishlist",
                  )
                }
                className="checkout-page__toolbar-action"
              >
                Move to Wishlist
              </Button>
            </Box>

            <Box className="checkout-page__items">
              {items.map((item) => (
                <CheckoutBagItem
                  item={item}
                  selected={selectedIds.includes(item.id)}
                  onToggleSelected={() =>
                    setSelectedIds((current) =>
                      current.includes(item.id)
                        ? current.filter((id) => id !== item.id)
                        : [...current, item.id],
                    )
                  }
                  onRemove={() => removeBagItems([item.id], "remove")}
                  onMoveToWishlist={() =>
                    removeBagItems([item.id], "wishlist")
                  }
                  onPriceDetailsLoaded={handlePriceDetailsLoaded}
                  key={item.id}
                />
              ))}
            </Box>

            {user === null ? (
              <Box className="checkout-page__login-banner">
                <Box className="checkout-page__login-avatars" aria-hidden="true">
                  <Avatar>Ka</Avatar>
                  <Avatar>Ri</Avatar>
                  <Avatar>Mo</Avatar>
                </Box>
                <Typography component="p">
                  Login to see items from your existing bag and wishlist.
                </Typography>
                <Button
                  type="button"
                  onClick={() => navigate("/login?returnTo=%2Fcheckout")}
                >
                  Login Now
                </Button>
              </Box>
            ) : null}
          </Grid>

          <Grid size={{ xs: 12, md: 4 }} className="checkout-page__side-column">
            <Box component="aside" className="checkout-page__panel">
              <Typography component="h2" className="checkout-page__section-label">
                COUPONS
              </Typography>
              <Box className="checkout-page__coupon-row">
                <LocalOfferOutlinedIcon aria-hidden="true" />
                <Typography component="strong">Apply Coupons</Typography>
                <Button type="button" disabled>
                  Apply
                </Button>
              </Box>
              <Typography component="p" className="checkout-page__login-offer">
                <span>Login</span> to get upto ₹500 OFF on first order
              </Typography>

              <Box className="checkout-page__divider" />
              <Typography component="h2" className="checkout-page__section-label">
                SUPPORT TRANSFORMATIVE SOCIAL WORK IN INDIA
              </Typography>
              <Box className="checkout-page__donation-heading">
                <Checkbox
                  disabled
                  inputProps={{ "aria-label": "Donate and make a difference" }}
                />
                <Typography component="strong">
                  Donate and make a difference
                </Typography>
              </Box>
              <Box className="checkout-page__donation-options">
                {[10, 20, 50, 100].map((amount) => (
                  <Button
                    type="button"
                    disabled
                    key={amount}
                    className="checkout-page__donation-chip"
                  >
                    ₹{amount}
                  </Button>
                ))}
              </Box>
              <Button
                type="button"
                disabled
                className="checkout-page__know-more"
              >
                Know More
              </Button>

              <Box className="checkout-page__divider" />
              <Typography component="h2" className="checkout-page__section-label">
                PRICE DETAILS ({selectedItems.length}{" "}
                {selectedItems.length === 1 ? "Item" : "Items"})
              </Typography>
              <Box className="checkout-page__price-row">
                <Typography component="span">Total MRP</Typography>
                <Typography component="span">
                  {formatPrice(totalMrp, currency)}
                </Typography>
              </Box>
              <Box className="checkout-page__price-row">
                <Typography component="span">Discount on MRP</Typography>
                <Typography
                  component="span"
                  className="checkout-page__discount-value"
                >
                  - {formatPrice(discountOnMrp, currency)}
                </Typography>
              </Box>
              <Box className="checkout-page__price-row">
                <Typography component="span">Coupon Discount</Typography>
                <Button type="button" disabled>
                  Apply Coupon
                </Button>
              </Box>
              <Box className="checkout-page__price-row">
                <Typography component="span">
                  Platform Fee{" "}
                  <Button
                    type="button"
                    disabled
                    className="checkout-page__know-more-inline"
                  >
                    Know More
                  </Button>
                </Typography>
                <Typography component="span">
                  {formatPrice(PLATFORM_FEE_PLACEHOLDER, currency)}
                </Typography>
              </Box>
              <Box className="checkout-page__total-row">
                <Typography component="strong">Total Amount</Typography>
                <Typography component="strong">
                  {formatPrice(totalAmount, currency)}
                </Typography>
              </Box>
              <Typography component="p" className="checkout-page__terms">
                By placing the order, you agree to Kartly&apos;s{" "}
                <span>Terms of Use</span> and <span>Privacy Policy</span>
              </Typography>
              <Button
                type="button"
                variant="contained"
                disabled
                className="checkout-page__place-order"
                title="Order placement is not available in this build"
              >
                Place Order
              </Button>
            </Box>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}

export default CheckoutPage;
