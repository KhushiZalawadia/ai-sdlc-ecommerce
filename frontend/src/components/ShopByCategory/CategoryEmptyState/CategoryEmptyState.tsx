import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import "./CategoryEmptyState.scss";

function CategoryEmptyState() {
  return (
    <Box className="category-empty-state" role="status" aria-live="polite">
      <Typography component="p" className="category-empty-state__message">
        No Data to load. Please try again later.
      </Typography>
    </Box>
  );
}

export default CategoryEmptyState;
