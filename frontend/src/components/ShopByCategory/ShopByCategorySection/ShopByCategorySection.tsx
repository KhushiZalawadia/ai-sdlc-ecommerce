import Typography from "@mui/material/Typography";
import { useGetCategoriesQuery } from "../../../hooks/useGetCategoriesQuery";
import CategoryCard from "../CategoryCard/CategoryCard";
import CategoryCardSkeleton from "../CategoryCardSkeleton/CategoryCardSkeleton";
import CategoryEmptyState from "../CategoryEmptyState/CategoryEmptyState";
import CategoryGrid from "../CategoryGrid/CategoryGrid";
import "./ShopByCategorySection.scss";

const skeletonCardKeys = Array.from({ length: 22 }, (_, index) => index);

function ShopByCategorySection() {
  const { data: categories, isError, isFetching, isLoading } =
    useGetCategoriesQuery();
  const isPending = isLoading || isFetching;

  return (
    <section
      className="shop-by-category"
      aria-labelledby="shop-by-category-heading"
      aria-busy={isPending}
    >
      <Typography
        component="h2"
        className="shop-by-category__heading"
        id="shop-by-category-heading"
      >
        SHOP BY CATEGORY
      </Typography>

      {isPending ? (
        <CategoryGrid>
          {skeletonCardKeys.map((key) => (
            <CategoryCardSkeleton key={key} />
          ))}
        </CategoryGrid>
      ) : isError || !categories?.length ? (
        <CategoryEmptyState />
      ) : (
        <CategoryGrid>
          {categories.map((category) => (
            <CategoryCard category={category} key={category.name} />
          ))}
        </CategoryGrid>
      )}
    </section>
  );
}

export default ShopByCategorySection;
