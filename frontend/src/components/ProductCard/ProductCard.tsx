import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import StarIcon from "@mui/icons-material/Star";
import type { KeyboardEvent } from "react";
import type { Product } from "../../api/shopByProductApi";
import "./ProductCard.scss";

interface ProductCardProps {
  product: Product;
  onView: (id: string) => void;
}

function ProductCard({ product, onView }: ProductCardProps) {
  const fallbackImage = "/product-placeholder.svg";

  const formatPrice = (price: number) => {
    const rounded = price.toFixed(2).replace(/\.?0+$/, "");
    return `Rs ${rounded}`;
  };
  const discountLabel =
    product.discountText ??
    (product.discountPercent !== undefined
      ? `${product.discountPercent}% OFF`
      : undefined);
  const hasRating =
    product.rating !== undefined || product.reviewCount !== undefined;
  const formattedReviewCount =
    product.reviewCount === undefined
      ? undefined
      : product.reviewCount >= 1000
        ? `${(product.reviewCount / 1000).toFixed(1).replace(/\.0$/, "")}k`
        : product.reviewCount.toString();

  return (
    <Card
      component="article"
      className={`product-card${product.inStock ? "" : " product-card--out-of-stock"}`}
      elevation={0}
      role="link"
      tabIndex={0}
      aria-label={`View ${product.name} details`}
      onClick={() => onView(product.id)}
      onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
        if (event.target !== event.currentTarget) {
          return;
        }

        if (event.key === "Enter") {
          onView(product.id);
        } else if (event.key === " ") {
          event.preventDefault();
          onView(product.id);
        }
      }}
    >
      <div className="product-card__media">
        <img
          className="product-card__image"
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = fallbackImage;
          }}
        />
        {hasRating ? (
          <div
            className="product-card__rating"
            aria-label={[
              product.rating === undefined ? undefined : `Rating ${product.rating}`,
              product.reviewCount === undefined
                ? undefined
                : `${product.reviewCount} reviews`,
            ].filter(Boolean).join(", ")}
          >
            {product.rating !== undefined ? (
              <span className="product-card__rating-value">
                {product.rating}
              </span>
            ) : null}
            {product.rating !== undefined ? (
              <StarIcon className="product-card__rating-star" aria-hidden="true" />
            ) : null}
            {formattedReviewCount !== undefined ? (
              <span className="product-card__review-count">
                {formattedReviewCount}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
      <CardContent className="product-card__content">
        {product.brand ? (
          <Typography component="p" className="product-card__brand">
            {product.brand}
          </Typography>
        ) : null}
        <Typography component="h3" className="product-card__name">
          {product.name}
        </Typography>
        {product.inStock ? (
          <div className="product-card__price-row">
            {typeof product.price === "number" ? (
              <Typography component="span" className="product-card__price">
                {formatPrice(product.price)}
              </Typography>
            ) : null}
            {typeof product.compareAtPrice === "number" ? (
              <Typography component="span" className="product-card__compare-price">
                {formatPrice(product.compareAtPrice)}
              </Typography>
            ) : null}
            {discountLabel !== undefined ? (
              <Typography component="span" className="product-card__discount">
                {discountLabel}
              </Typography>
            ) : null}
          </div>
        ) : (
          <Typography component="span" className="product-card__out-of-stock">
            Out of stock
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

export default ProductCard;
