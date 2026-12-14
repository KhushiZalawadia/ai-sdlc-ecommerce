import AppleIcon from "@mui/icons-material/Apple";
import AssignmentReturnOutlinedIcon from "@mui/icons-material/AssignmentReturnOutlined";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import TwitterIcon from "@mui/icons-material/Twitter";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import YouTubeIcon from "@mui/icons-material/YouTube";
import Grid from "@mui/material/Grid";
import "./KartlyFooter.scss";

const onlineShoppingItems = [
  "Men",
  "Women",
  "Kids",
  "Home",
  "Beauty",
  "Genz",
  "Gift Cards",
  "Kartly Insider",
];

const usefulLinks = [
  "Blog",
  "Careers",
  "Site Map",
  "Corporate Information",
  "Whitehat",
  "Cleartrip",
  "Kartly Global",
];

const customerPolicies = [
  "Contact Us",
  "FAQ",
  "T&C",
  "Terms Of Use",
  "Track Orders",
  "Shipping",
  "Cancellation",
  "Privacy policy",
  "Grievance Redressal",
  "FSSAI Food Safety Connect app",
  "Dark Pattern Self Audit Certification",
];

const popularSearches = [
  "Makeup",
  "Dresses For Girls",
  "T-Shirts",
  "Sandals",
  "Headphones",
  "Babydolls",
  "Blazers For Men",
  "Handbags",
  "Ladies Watches",
  "Bags",
  "Sport Shoes",
  "Reebok Shoes",
  "Puma Shoes",
  "Boxers",
  "Wallets",
  "Tops",
  "Earrings",
  "Fastrack Watches",
  "Kurtis",
  "Nike",
  "Smart Watches",
  "Titan Watches",
  "Designer Blouse",
  "Gowns",
  "Rings",
  "Cricket Shoes",
  "Forever 21",
  "Eye Makeup",
  "Photo Frames",
  "Punjabi Suits",
  "Bikini",
  "Kartly Fashion Show",
  "Lipstick",
  "Saree",
  "Watches",
  "Dresses",
  "Lehenga",
  "Nike Shoes",
  "Goggles",
  "Bras",
  "Suit",
  "Chinos",
  "Shoes",
  "Adidas Shoes",
  "Woodland Shoes",
  "Jewellery",
  "Designers Sarees",
];

function KartlyFooter() {
  return (
    <footer className="kartly-footer" aria-label="Kartly footer">
      <div className="kartly-footer__inner">
        <Grid
          container
          columnSpacing={{ xs: 2, md: 3 }}
          rowSpacing={{ xs: 4, md: 3 }}
          className="kartly-footer__columns"
        >
          <Grid size={{ xs: 12, sm: 6, md: 2, lg: 2 }}>
            <section className="kartly-footer__column">
              <h2 className="kartly-footer__heading">Online Shopping</h2>
              <ul className="kartly-footer__list" aria-label="Online shopping">
                {onlineShoppingItems.map((item) => (
                  <li className="kartly-footer__item" key={item}>
                    {item}
                  </li>
                ))}
              </ul>

              <h2 className="kartly-footer__heading kartly-footer__heading--spaced">
                Useful Links
              </h2>
              <ul className="kartly-footer__list" aria-label="Useful links">
                {usefulLinks.map((item) => (
                  <li className="kartly-footer__item" key={item}>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2, lg: 2 }}>
            <section className="kartly-footer__column">
              <h2 className="kartly-footer__heading">Customer Policies</h2>
              <ul className="kartly-footer__list" aria-label="Customer policies">
                {customerPolicies.map((item) => (
                  <li className="kartly-footer__item" key={item}>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }}>
            <section className="kartly-footer__column">
              <h2 className="kartly-footer__heading">
                Experience Kartly App on Mobile
              </h2>
              <div className="kartly-footer__app-badges">
                <div
                  className="kartly-footer__store-badge"
                  role="img"
                  aria-label="Get it on Google Play"
                >
                  <PlayArrowIcon
                    className="kartly-footer__play-icon"
                    aria-hidden="true"
                  />
                  <span className="kartly-footer__store-copy">
                    <span className="kartly-footer__store-caption">
                      Get it on
                    </span>
                    <span className="kartly-footer__store-name">
                      Google Play
                    </span>
                  </span>
                </div>
                <div
                  className="kartly-footer__store-badge kartly-footer__store-badge--apple"
                  role="img"
                  aria-label="Download on the App Store"
                >
                  <AppleIcon
                    className="kartly-footer__apple-icon"
                    aria-hidden="true"
                  />
                  <span className="kartly-footer__store-copy">
                    <span className="kartly-footer__store-caption">
                      Download on the
                    </span>
                    <span className="kartly-footer__store-name">App Store</span>
                  </span>
                </div>
              </div>

              <h2 className="kartly-footer__heading kartly-footer__heading--social">
                Keep in touch
              </h2>
              <div
                className="kartly-footer__social-icons"
                role="img"
                aria-label="Facebook, Twitter, YouTube, and Instagram"
              >
                <FacebookIcon aria-hidden="true" />
                <TwitterIcon aria-hidden="true" />
                <YouTubeIcon aria-hidden="true" />
                <InstagramIcon aria-hidden="true" />
              </div>
            </section>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }}>
            <section className="kartly-footer__column kartly-footer__promises">
              <div className="kartly-footer__promise">
                <WorkspacePremiumOutlinedIcon
                  className="kartly-footer__promise-icon"
                  aria-hidden="true"
                />
                <p className="kartly-footer__promise-copy">
                  <strong>100% ORIGINAL</strong> guarantee for all products at
                  kartly.com
                </p>
              </div>
              <div className="kartly-footer__promise">
                <AssignmentReturnOutlinedIcon
                  className="kartly-footer__promise-icon"
                  aria-hidden="true"
                />
                <p className="kartly-footer__promise-copy">
                  <strong>Return within 14 days</strong> of receiving your
                  order
                </p>
              </div>
            </section>
          </Grid>
        </Grid>

        <section className="kartly-footer__popular" aria-labelledby="popular-searches">
          <div className="kartly-footer__popular-heading">
            <h2
              className="kartly-footer__heading kartly-footer__heading--compact"
              id="popular-searches"
            >
              Popular Searches
            </h2>
            <span className="kartly-footer__rule" aria-hidden="true" />
          </div>
          <p className="kartly-footer__searches">
            {popularSearches.map((item) => (
              <span className="kartly-footer__search-item" key={item}>
                {item}
              </span>
            ))}
          </p>
        </section>

        <div className="kartly-footer__bottom">
          <p className="kartly-footer__contact">
            In case of any concern,{" "}
            <strong className="kartly-footer__contact-label">Contact Us</strong>
          </p>
          <p className="kartly-footer__copyright">
            © 2026 Kartly. All rights reserved.
          </p>
          <p className="kartly-footer__company">A Flipkart company</p>
        </div>
      </div>
    </footer>
  );
}

export default KartlyFooter;
