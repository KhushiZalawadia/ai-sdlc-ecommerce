import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Grid from "@mui/material/Grid";
import Link from "@mui/material/Link";
import Pagination from "@mui/material/Pagination";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { useGetProductsQuery } from "../hooks/useGetProductsQuery";
import ProductCard from "../components/ProductCard/ProductCard";
import "./ProductListingPage.scss";

function ProductListingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetProductsQuery(
    { categoryId: id ?? "", page, pageSize: 20, sort: "default", inStockOnly: false },
    { skip: !id },
  );

  const handleView = (productId: string) => {
    if (id) {
      navigate(`/category/${encodeURIComponent(id)}/product/${encodeURIComponent(productId)}`);
    }
  };

  return (
    <main className="product-listing-page">
      <Box className="product-listing-page__toolbar">
        <Breadcrumbs aria-label="Breadcrumb" className="product-listing-page__breadcrumb">
          <Link component={RouterLink} to="/" underline="hover" color="inherit">
            Home
          </Link>
          <Typography component="span" className="product-listing-page__crumb-current">
            {data?.categoryName ?? "Products"}
          </Typography>
        </Breadcrumbs>
        <Typography component="h1" className="product-listing-page__title">
          {data?.categoryName ?? "Products"}
        </Typography>
      </Box>

      {(isLoading || isFetching) && !data ? (
        <Box className="product-listing-page__loading" aria-busy="true">
          {Array.from({ length: 8 }, (_, index) => (
            <Box className="product-listing-page__skeleton" key={index} />
          ))}
        </Box>
      ) : isError ? (
        <Box className="product-listing-page__state">
          <Typography component="p">
            {error && "status" in error && error.status === 404
              ? "Category not found."
              : "Unable to load products."}
          </Typography>
          {(!error || !("status" in error) || error.status !== 404) ? (
            <Button variant="contained" onClick={() => refetch()}>
              Retry
            </Button>
          ) : null}
        </Box>
      ) : data?.items.length === 0 ? (
        <Box className="product-listing-page__state">
          <Typography component="p">No products in this category yet.</Typography>
        </Box>
      ) : data ? (
        <>
          <Grid container spacing={2} className="product-listing-page__grid">
            {data.items.map((product) => (
              <Grid
                key={product.id}
                size={{ xs: 6, sm: 4, md: 3, lg: 2.4 }}
              >
                <ProductCard product={product} onView={handleView} />
              </Grid>
            ))}
          </Grid>
          {data.totalPages > 1 ? (
            <Box className="product-listing-page__pager">
              <Pagination
                count={data.totalPages}
                page={data.page}
                onChange={(_, nextPage) => setPage(nextPage)}
                color="primary"
              />
            </Box>
          ) : null}
        </>
      ) : null}
    </main>
  );
}

export default ProductListingPage;
