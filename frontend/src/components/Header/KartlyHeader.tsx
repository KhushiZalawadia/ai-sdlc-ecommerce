import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import { Link as RouterLink } from "react-router-dom";
import { useAppSelector } from "../../store/hooks";
import { selectBagItemCount } from "../../store/bagSlice";
import "./KartlyHeader.scss";

const categories = ["MEN", "WOMEN", "KIDS", "HOME", "BEAUTY", "GENZ"];

interface KartlyHeaderProps {
  showProfile?: boolean;
}

function KartlyHeader({ showProfile = true }: KartlyHeaderProps) {
  const itemCount = useAppSelector(selectBagItemCount);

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
          {showProfile ? (
            <RouterLink
              to="/login"
              className="kartly-header__tool kartly-header__profile-link"
              aria-label="Log in"
            >
              <PersonOutlineIcon aria-hidden="true" />
              <span>Profile</span>
            </RouterLink>
          ) : null}
          <div className="kartly-header__tool">
            <FavoriteBorderIcon aria-hidden="true" />
            <span>Wishlist</span>
          </div>
          <RouterLink
            to="/checkout"
            className="kartly-header__tool kartly-header__bag-link"
            aria-label={`Bag${itemCount > 0 ? `, ${itemCount} items` : ""}`}
          >
            <span className="kartly-header__bag-icon">
              <ShoppingBagOutlinedIcon aria-hidden="true" />
              {itemCount > 0 ? (
                <span className="kartly-header__bag-count" aria-hidden="true">
                  {itemCount}
                </span>
              ) : null}
            </span>
            <span>Bag</span>
          </RouterLink>
        </div>
      </div>
    </header>
  );
}

export default KartlyHeader;