import KartlyFooter from "../components/Footer/KartlyFooter";
import KartlyHeader from "../components/Header/KartlyHeader";
import ShopByCategorySection from "../components/ShopByCategory/ShopByCategorySection/ShopByCategorySection";

function LandingPage() {
  return (
    <main>
      <KartlyHeader />
      <ShopByCategorySection />
      <KartlyFooter />
    </main>
  );
}

export default LandingPage;