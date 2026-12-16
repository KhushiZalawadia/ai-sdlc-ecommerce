import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useNavigate } from "react-router-dom";
import type { ShopCategory } from "../../../api/shopByCategoryApi";
import "./CategoryCard.scss";

interface CategoryCardProps {
  category: ShopCategory;
}

function CategoryCard({ category }: CategoryCardProps) {
  const discount = category.discount?.trim();
  const navigate = useNavigate();

  const openCategory = () => {
    navigate(`/category/${encodeURIComponent(category.id)}/products`);
  };

  return (
    <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
      <Card
        component="article"
        className="category-card"
        elevation={0}
        onClick={openCategory}
        role="link"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openCategory();
          }
        }}
      >
        <img
          className="category-card__image"
          src={category.image}
          alt={category.name}
          loading="lazy"
        />
        <CardContent className="category-card__content">
          <Typography component="h3" className="category-card__name">
            {category.name}
          </Typography>
          {discount ? (
            <Typography component="span" className="category-card__discount">
              {discount}
            </Typography>
          ) : null}
          <Typography component="span" className="category-card__action">
            SHOP NOW
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

export default CategoryCard;
