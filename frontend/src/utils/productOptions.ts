import type { ProductDetail } from "../api/shopByProductDetailApi";

export interface RequiredProductOptionGroups {
  requiredColour: boolean;
  requiredSize: boolean;
}

export function getRequiredProductOptionGroups(
  product: Pick<ProductDetail, "colors" | "sizes">,
): RequiredProductOptionGroups {
  const sizes = product.sizes ?? [];

  // Size chips follow the product data, so apparel can be size-only or use both groups without category lookup.
  return {
    requiredColour: (product.colors?.length ?? 0) > 0,
    requiredSize:
      sizes.length > 0 &&
      !(sizes.length === 1 && sizes[0] === "One Size"),
  };
}

export function createGuestBagLineId(
  productId: string,
  selectedColour?: string,
  selectedSize?: string,
): string {
  return `guest:${JSON.stringify([
    productId,
    selectedColour ?? null,
    selectedSize ?? null,
  ])}`;
}
