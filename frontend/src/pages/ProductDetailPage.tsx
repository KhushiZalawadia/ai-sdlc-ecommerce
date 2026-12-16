import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import StarIcon from "@mui/icons-material/Star";
import { useEffect, useRef, useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { useGetProductDetailQuery } from "../hooks/useGetProductDetailQuery";
import { useBag } from "../hooks/useBag";
import { getRequiredProductOptionGroups } from "../utils/productOptions";
import { useAppDispatch } from "../store/hooks";
import { showBagToast } from "../store/bagSlice";
import "./ProductDetailPage.scss";

type OptionGroup = "color" | "size";

function isGuid(value: string | undefined): value is string {
  return value !== undefined &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function getHttpStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("status" in error)) {
    return undefined;
  }

  return typeof error.status === "number" ? error.status : undefined;
}

function formatPrice(price: number, currency: string): string {
  const amount = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(price);

  return currency === "INR" ? `₹${amount}` : `${currency} ${amount}`;
}

function ProductDetailPage() {
  const { categoryId, productId } = useParams<{
    categoryId: string;
    productId: string;
  }>();
  const navigate = useNavigate();
  const [selection, setSelection] = useState<{
    productId: string;
    color?: string;
    size?: string;
  }>({ productId: "" });
  const [optionErrors, setOptionErrors] = useState({
    color: false,
    size: false,
  });
  const [shakingGroups, setShakingGroups] = useState({
    color: false,
    size: false,
  });
  const [addedToBag, setAddedToBag] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const shakeTimers = useRef<Record<OptionGroup, number | undefined>>({
    color: undefined,
    size: undefined,
  });
  const dispatch = useAppDispatch();
  const { addProduct, isAdding } = useBag();
  const validProductId = isGuid(productId);
  useEffect(() => {
    setSelection({ productId: productId ?? "" });
    setOptionErrors({ color: false, size: false });
    setShakingGroups({ color: false, size: false });
    setAddedToBag(false);
    setAddError(null);

    return () => {
      Object.values(shakeTimers.current).forEach((timerId) => {
        if (timerId !== undefined) {
          window.clearTimeout(timerId);
        }
      });
    };
  }, [productId]);

  const {
    currentData,
    isError,
    isFetching,
    isLoading,
    error,
    refetch,
  } = useGetProductDetailQuery(productId ?? "", { skip: !validProductId });

  if (!validProductId) {
    return (
      <Box component="main" className="product-detail-page">
        <Box className="product-detail-page__state">
          <Typography component="h1" className="product-detail-page__state-title">
            Product not found
          </Typography>
          {isGuid(categoryId) ? (
            <Button
              type="button"
              variant="outlined"
              onClick={() => navigate(`/category/${categoryId}/products`)}
            >
              Back to category
            </Button>
          ) : null}
        </Box>
      </Box>
    );
  }

  if ((isLoading || isFetching) && !currentData) {
    return (
      <Box
        component="main"
        className="product-detail-page"
        aria-busy="true"
        aria-label="Loading product details"
      >
        <Box className="product-detail-page__state">
          <CircularProgress aria-label="Loading" />
          <Typography component="p">Loading product details…</Typography>
        </Box>
      </Box>
    );
  }

  if (isError) {
    const status = getHttpStatus(error);
    if (status === 400 || status === 404) {
      return (
        <Box component="main" className="product-detail-page">
          <Box className="product-detail-page__state">
            <Typography component="h1" className="product-detail-page__state-title">
              Product not found
            </Typography>
            {isGuid(categoryId) ? (
              <Button
                type="button"
                variant="outlined"
                onClick={() => navigate(`/category/${categoryId}/products`)}
              >
                Back to category
              </Button>
            ) : null}
          </Box>
        </Box>
      );
    }

    return (
      <Box component="main" className="product-detail-page">
        <Box className="product-detail-page__state">
          <Typography component="h1" className="product-detail-page__state-title">
            Unable to load product details
          </Typography>
          <Button type="button" variant="contained" onClick={() => refetch()}>
            Retry
          </Button>
        </Box>
      </Box>
    );
  }

  if (!currentData) {
    return (
      <Box component="main" className="product-detail-page">
        <Box className="product-detail-page__state">
          <Typography component="h1" className="product-detail-page__state-title">
            Unable to load product details
          </Typography>
          <Button type="button" variant="contained" onClick={() => refetch()}>
            Retry
          </Button>
        </Box>
      </Box>
    );
  }

  const product = currentData;
  const colors = product.colors ?? [];
  const sizes = product.sizes ?? [];
  const requiredGroups = getRequiredProductOptionGroups(product);
  const showSizes = requiredGroups.requiredSize;
  const selectedColor =
    selection.productId === product.id ? selection.color : undefined;
  const selectedSize =
    selection.productId === product.id ? selection.size : undefined;
  const hasDiscount =
    product.discountText !== undefined ||
    product.discountPercent !== undefined;
  const discountLabel =
    product.discountText ??
    (product.discountPercent !== undefined
      ? `${product.discountPercent}% OFF`
      : undefined);

  const updateSelection = (option: "color" | "size", value: string) => {
    setSelection((current) => ({
      productId: product.id,
      color: option === "color"
        ? value
        : current.productId === product.id
          ? current.color
          : undefined,
      size: option === "size"
        ? value
        : current.productId === product.id
          ? current.size
          : undefined,
    }));
    setOptionErrors((current) => ({ ...current, [option]: false }));
    setShakingGroups((current) => ({ ...current, [option]: false }));
    const timerId = shakeTimers.current[option];
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      shakeTimers.current[option] = undefined;
    }
  };

  const shakeGroup = (group: OptionGroup) => {
    setShakingGroups((current) => ({ ...current, [group]: true }));
    const currentTimer = shakeTimers.current[group];
    if (currentTimer !== undefined) {
      window.clearTimeout(currentTimer);
    }
    shakeTimers.current[group] = window.setTimeout(() => {
      setShakingGroups((current) => ({ ...current, [group]: false }));
      shakeTimers.current[group] = undefined;
    }, 400);
  };

  const handleAddToBag = async () => {
    const missingColor =
      requiredGroups.requiredColour && selectedColor === undefined;
    const missingSize =
      requiredGroups.requiredSize && selectedSize === undefined;
    setOptionErrors({ color: missingColor, size: missingSize });
    setAddError(null);

    if (missingColor || missingSize) {
      if (missingColor) {
        shakeGroup("color");
      }
      if (missingSize) {
        shakeGroup("size");
      }
      return;
    }

    const result = await addProduct(product, selectedColor, selectedSize);
    if (!result.success) {
      setAddError(result.message);
      return;
    }

    setOptionErrors({ color: false, size: false });
    setShakingGroups({ color: false, size: false });
    setAddError(null);
    setAddedToBag(true);
    dispatch(
      showBagToast(
        result.alreadyAdded
          ? `${product.name} quantity updated in your bag.`
          : `${product.name} added to your bag.`,
      ),
    );
  };

  const fallbackImage = "/product-placeholder.svg";

  return (
    <Box component="main" className="product-detail-page">
      <Breadcrumbs
        separator="/"
        aria-label="Breadcrumb"
        className="product-detail-page__breadcrumb"
      >
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Home
        </Link>
        <Link
          component={RouterLink}
          to={`/category/${encodeURIComponent(product.categoryId)}/products`}
          underline="hover"
          color="inherit"
        >
          {product.categoryName}
        </Link>
        <Typography color="text.primary">{product.name}</Typography>
      </Breadcrumbs>

      <Box className="product-detail-page__layout">
        <img
          className="product-detail-page__image"
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = fallbackImage;
          }}
        />

        <Box className="product-detail-page__information">
          {product.brand ? (
            <Typography component="p" className="product-detail-page__brand">
              {product.brand}
            </Typography>
          ) : null}

          <Typography component="h1" className="product-detail-page__name">
            {product.name}
          </Typography>

          {product.rating !== undefined || product.reviewCount !== undefined ? (
            <Box
              className="product-detail-page__rating"
              aria-label={[
                product.rating === undefined
                  ? undefined
                  : `Rating ${product.rating}`,
                product.reviewCount === undefined
                  ? undefined
                  : `${product.reviewCount} reviews`,
              ].filter(Boolean).join(", ")}
            >
              {product.rating !== undefined ? (
                <span className="product-detail-page__rating-score">
                  {product.rating.toFixed(1)}
                  <StarIcon aria-hidden="true" />
                </span>
              ) : null}
              {product.reviewCount !== undefined ? (
                <span className="product-detail-page__review-count">
                  {product.reviewCount}
                </span>
              ) : null}
            </Box>
          ) : null}

          <Box className="product-detail-page__price-area">
            <Box className="product-detail-page__price-row">
              <Typography component="p" className="product-detail-page__price">
                {formatPrice(product.price, product.currency)}
              </Typography>
              {product.compareAtPrice !== undefined ? (
                <Typography
                  component="span"
                  className="product-detail-page__compare-price"
                >
                  MRP{" "}
                  <s>{formatPrice(product.compareAtPrice, product.currency)}</s>
                </Typography>
              ) : null}
              {hasDiscount && discountLabel !== undefined ? (
                <Chip
                  label={discountLabel}
                  size="small"
                  className="product-detail-page__discount"
                />
              ) : null}
            </Box>

            <Typography component="p" className="product-detail-page__tax">
              Inclusive of all taxes
            </Typography>
          </Box>

          <Typography
            component="p"
            className={`product-detail-page__stock${
              product.inStock
                ? " product-detail-page__stock--available"
                : " product-detail-page__stock--unavailable"
            }`}
          >
            {product.inStock ? "In stock" : "Out of stock"}
          </Typography>

          {requiredGroups.requiredColour ? (
            <Box
              component="section"
              className={`product-detail-page__option-group${
                shakingGroups.color
                  ? " product-detail-page__option-group--shake"
                  : ""
              }`}
              aria-label="Available colours"
            >
              <Typography component="h2" className="product-detail-page__option-title">
                Colour
              </Typography>
              {optionErrors.color ? (
                <Typography
                  component="p"
                  className="product-detail-page__option-error"
                  role="alert"
                >
                  Please select a colour.
                </Typography>
              ) : null}
              <Box className="product-detail-page__chips">
                {colors.map((color, index) => (
                  <Chip
                    key={`${color}-${index}`}
                    label={color}
                    clickable
                    aria-pressed={selectedColor === color}
                    variant={selectedColor === color ? "filled" : "outlined"}
                    className={`product-detail-page__chip${
                      selectedColor === color
                        ? " product-detail-page__chip--selected"
                        : ""
                    }`}
                    onClick={() => updateSelection("color", color)}
                  />
                ))}
              </Box>
            </Box>
          ) : null}

          {showSizes ? (
            <Box
              component="section"
              className={`product-detail-page__option-group${
                shakingGroups.size
                  ? " product-detail-page__option-group--shake"
                  : ""
              }`}
              aria-label="Available sizes"
            >
              <Typography component="h2" className="product-detail-page__option-title">
                Size
              </Typography>
              {optionErrors.size ? (
                <Typography
                  component="p"
                  className="product-detail-page__option-error"
                  role="alert"
                >
                  Please select a size.
                </Typography>
              ) : null}
              <Box className="product-detail-page__chips">
                {sizes.map((size, index) => (
                  <Chip
                    key={`${size}-${index}`}
                    label={size}
                    clickable
                    aria-pressed={selectedSize === size}
                    variant={selectedSize === size ? "filled" : "outlined"}
                    className={`product-detail-page__chip${
                      selectedSize === size
                        ? " product-detail-page__chip--selected"
                        : ""
                    }`}
                    onClick={() => updateSelection("size", size)}
                  />
                ))}
              </Box>
            </Box>
          ) : null}

          <Typography component="p" className="product-detail-page__description">
            {product.description}
          </Typography>

          <Box className="product-detail-page__actions">
            <Button
              type="button"
              variant="contained"
              className="product-detail-page__add-to-bag"
              disabled={isAdding}
              onClick={() => {
                if (addedToBag) {
                  navigate("/checkout");
                  return;
                }

                void handleAddToBag();
              }}
            >
              {addedToBag ? "GO TO BAG ->" : "ADD TO BAG"}
            </Button>
            <Button
              type="button"
              variant="outlined"
              className="product-detail-page__wishlist"
              aria-label={`Wishlist ${product.name}; not available yet`}
            >
              Wishlist
            </Button>
          </Box>
          {addError ? (
            <Typography
              component="p"
              className="product-detail-page__bag-error"
              role="alert"
            >
              {addError}
            </Typography>
          ) : null}

          <Button
            type="button"
            variant="text"
            className="product-detail-page__back"
            onClick={() => navigate(`/category/${product.categoryId}/products`)}
          >
            Back to category
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default ProductDetailPage;
