import { BrowserRouter, Route, Routes } from "react-router-dom";
import KartlyFooter from "./components/Footer/KartlyFooter";
import KartlyHeader from "./components/Header/KartlyHeader";
import LandingPage from "./pages/LandingPage";
import ProductListingPage from "./pages/ProductListingPage";
import ProductDetailPage from "./pages/ProductDetailPage";

function App() {
  return (
    <BrowserRouter>
      <KartlyHeader />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/category/:id/products" element={<ProductListingPage />} />
        <Route
          path="/category/:categoryId/product/:productId"
          element={<ProductDetailPage />}
        />
      </Routes>
      <KartlyFooter />
    </BrowserRouter>
  );
}

export default App;