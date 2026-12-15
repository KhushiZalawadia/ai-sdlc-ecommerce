import Grid from "@mui/material/Grid";
import Skeleton from "@mui/material/Skeleton";
import "./CategoryCardSkeleton.scss";

function CategoryCardSkeleton() {
  return (
    <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
      <div className="category-card-skeleton" aria-hidden="true">
        <Skeleton
          className="category-card-skeleton__image"
          variant="rectangular"
          animation="pulse"
        />
        <div className="category-card-skeleton__content">
          <Skeleton
            className="category-card-skeleton__line category-card-skeleton__line--name"
            variant="text"
            animation="pulse"
          />
          <Skeleton
            className="category-card-skeleton__line category-card-skeleton__line--discount"
            variant="text"
            animation="pulse"
          />
          <Skeleton
            className="category-card-skeleton__line category-card-skeleton__line--action"
            variant="text"
            animation="pulse"
          />
        </div>
      </div>
    </Grid>
  );
}

export default CategoryCardSkeleton;
