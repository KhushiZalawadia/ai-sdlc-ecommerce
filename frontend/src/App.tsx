import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import KartlyFooter from "./components/Footer/KartlyFooter";
import KartlyHeader from "./components/Header/KartlyHeader";
import BagStateSync from "./components/Bag/BagStateSync";
import BagToastHost from "./components/Bag/BagToastHost";
import CheckoutPage from "./pages/CheckoutPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import ProductListingPage from "./pages/ProductListingPage";
import ProductDetailPage from "./pages/ProductDetailPage";

function AppLayout() {
  const { pathname } = useLocation();
  const isCheckout = pathname === "/checkout";
  const isLogin = pathname === "/login";

  return (
    <>
      <BagStateSync />
      {!isCheckout ? <KartlyHeader showProfile={!isLogin} /> : null}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/category/:id/products" element={<ProductListingPage />} />
        <Route
          path="/category/:categoryId/product/:productId"
          element={<ProductDetailPage />}
        />
      </Routes>
      <BagToastHost />
      {!isCheckout && !isLogin ? <KartlyFooter /> : null}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;