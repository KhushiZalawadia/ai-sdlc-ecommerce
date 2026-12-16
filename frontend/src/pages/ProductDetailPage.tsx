import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import StarIcon from "@mui/icons-material/Star";
import { useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { useGetProductDetailQuery } from "../hooks/useGetProductDetailQuery";
import "./ProductDetailPage.scss";

const apparelCategoryNames = new Set([
  "Kids Wear",
  "Men's Footwear",
  "Women's Footwear",
  "Office Wear",
  "Men's Ethnic Wear",
  "Men's Activewear",
  "Women's Activewear",
  "Ethnic Wear",
  "Casual Wear",
  "Western Wear",
  "Sportswear",
  "Loungewear",
  "Size-Inclusive Styles",
  "Inclusive Styles",
]);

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
  const validProductId = isGuid(productId);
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
  const hasOnlyOneSize =
    sizes.length === 1 && sizes[0] === "One Size";
  // Only apparel categories render sizes; non-apparel categories never show a size group.
  const showSizes =
    apparelCategoryNames.has(product.categoryName) &&
    sizes.length > 0 &&
    !hasOnlyOneSize;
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

          {colors.length > 0 ? (
            <Box
              component="section"
              className="product-detail-page__option-group"
              aria-label="Available colours"
            >
              <Typography component="h2" className="product-detail-page__option-title">
                Colour
              </Typography>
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
              className="product-detail-page__option-group"
              aria-label="Available sizes"
            >
              <Typography component="h2" className="product-detail-page__option-title">
                Size
              </Typography>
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
              aria-disabled="true"
            >
              Add to Bag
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
