import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
// @ts-expect-error TypeScript may not have declarations for SCSS side-effect imports.
import "./KartlyHeader.scss";

const categories = ["MEN", "WOMEN", "KIDS", "HOME", "BEAUTY", "GENZ"];

function KartlyHeader() {
  return (
    <header className="kartly-header" aria-label="Kartly header">
      <div className="kartly-header__content">
        <div className="kartly-header__brand" aria-label="Kartly">
          <span className="kartly-header__logo" aria-hidden="true">
            K
          </span>
        </div>

        <div className="kartly-header__categories" aria-label="Categories">
          {categories.map((category) => (
            <span className="kartly-header__category" key={category}>
              {category}
            </span>
          ))}
        </div>

        <div className="kartly-header__search" aria-label="Search placeholder">
          <SearchIcon className="kartly-header__search-icon" aria-hidden="true" />
          <span>Search for products, brands and more</span>
        </div>

        <div className="kartly-header__tools" aria-label="Shopping tools">
          <div className="kartly-header__tool">
            <PersonOutlineIcon aria-hidden="true" />
            <span>Profile</span>
          </div>
          <div className="kartly-header__tool">
            <FavoriteBorderIcon aria-hidden="true" />
            <span>Wishlist</span>
          </div>
          <div className="kartly-header__tool">
            <ShoppingBagOutlinedIcon aria-hidden="true" />
            <span>Bag</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default KartlyHeader;