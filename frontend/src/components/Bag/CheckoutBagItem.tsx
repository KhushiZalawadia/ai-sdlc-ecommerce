import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { useEffect } from "react";
import { useGetProductDetailQuery } from "../../hooks/useGetProductDetailQuery";
import type { BagLine } from "../../api/shopByBagApi";
import "./CheckoutBagItem.scss";

interface CheckoutBagItemProps {
  item: BagLine;
  selected: boolean;
  onToggleSelected: () => void;
  onRemove: () => void;
  onMoveToWishlist: () => void;
  onPriceDetailsLoaded: (itemId: string, mrp: number) => void;
}

function formatPrice(price: number, currency: string): string {
  const amount = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(price);

  return currency === "INR" ? `₹${amount}` : `${currency} ${amount}`;
}

function CheckoutBagItem({
  item,
  selected,
  onToggleSelected,
  onRemove,
  onMoveToWishlist,
  onPriceDetailsLoaded,
}: CheckoutBagItemProps) {
  const {
    currentData,
    isError,
    isFetching,
    refetch,
  } = useGetProductDetailQuery(item.productId);
  const unitMrp = currentData?.compareAtPrice ?? item.price;
  const linePrice = item.price * item.quantity;
  const lineMrp = unitMrp * item.quantity;
  const savings = Math.max(0, lineMrp - linePrice);

  useEffect(() => {
    if (currentData) {
      onPriceDetailsLoaded(
        item.id,
        currentData.compareAtPrice ?? item.price,
      );
    }
  }, [currentData, item.id, item.price, onPriceDetailsLoaded]);

  return (
    <Box component="article" className="checkout-bag-item">
      <Box className="checkout-bag-item__image-wrap">
        <img
          className="checkout-bag-item__image"
          src={item.image}
          alt={item.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = "/product-placeholder.svg";
          }}
        />
        <Checkbox
          checked={selected}
          onChange={onToggleSelected}
          className="checkout-bag-item__selection"
          inputProps={{ "aria-label": `Select ${item.name}` }}
        />
      </Box>

      <Box className="checkout-bag-item__details">
        {currentData?.brand ? (
          <Typography component="p" className="checkout-bag-item__brand">
            {currentData.brand}
          </Typography>
        ) : null}
        <Typography component="h2" className="checkout-bag-item__name">
          {item.name}
        </Typography>
        <Box className="checkout-bag-item__options">
          {item.selectedColour ? (
            <Chip
              size="small"
              label={`Colour: ${item.selectedColour}`}
              className="checkout-bag-item__option"
            />
          ) : null}
          {item.selectedSize ? (
            <Box className="checkout-bag-item__option-control">
              <span>Size: {item.selectedSize}</span>
              <ExpandMoreIcon aria-hidden="true" />
            </Box>
          ) : null}
          <Box className="checkout-bag-item__option-control">
            <span>Qty: {item.quantity}</span>
            <ExpandMoreIcon aria-hidden="true" />
          </Box>
        </Box>

        {isFetching && !currentData ? (
          <Typography component="p" className="checkout-bag-item__query-state">
            Loading MRP details…
          </Typography>
        ) : null}
        {isError ? (
          <Alert
            severity="error"
            className="checkout-bag-item__query-error"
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
            Unable to load MRP details.
          </Alert>
        ) : null}

        <Box className="checkout-bag-item__prices">
          <Typography component="span" className="checkout-bag-item__price">
            {formatPrice(linePrice, item.currency)}
          </Typography>
          {lineMrp > linePrice ? (
            <Typography component="span" className="checkout-bag-item__mrp">
              <s>{formatPrice(lineMrp, item.currency)}</s>
            </Typography>
          ) : null}
          {savings > 0 ? (
            <Typography component="span" className="checkout-bag-item__savings">
              {formatPrice(savings, item.currency)} OFF
            </Typography>
          ) : null}
        </Box>
      </Box>

      <IconButton
        className="checkout-bag-item__remove"
        aria-label={`Remove ${item.name} from bag`}
        title="Remove item"
        onClick={onRemove}
      >
        <CloseIcon />
      </IconButton>
      <Button
        type="button"
        className="checkout-bag-item__wishlist"
        title="Move item out of the bag"
        onClick={onMoveToWishlist}
      >
        Move to Wishlist
      </Button>
    </Box>
  );
}

export default CheckoutBagItem;
