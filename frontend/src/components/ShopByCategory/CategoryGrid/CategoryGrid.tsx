import Grid from "@mui/material/Grid";
import type { ReactNode } from "react";
import "./CategoryGrid.scss";

interface CategoryGridProps {
  children: ReactNode;
}

function CategoryGrid({ children }: CategoryGridProps) {
  return (
    <Grid
      container
      columns={12}
      columnSpacing={{ xs: 1.5, sm: 2, md: 2.5 }}
      rowSpacing={{ xs: 2, sm: 2.5, md: 3 }}
      className="category-grid"
    >
      {children}
    </Grid>
  );
}

export default CategoryGrid;
