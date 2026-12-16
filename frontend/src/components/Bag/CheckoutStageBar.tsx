import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import "./CheckoutStageBar.scss";

const stages = ["BAG", "ADDRESS", "PAYMENT"];

function CheckoutStageBar() {
  return (
    <Box
      component="ol"
      className="checkout-stage-bar"
      aria-label="Checkout progress"
    >
      {stages.map((stage, index) => (
        <Box
          component="li"
          className={`checkout-stage-bar__stage${
            index === 0 ? " checkout-stage-bar__stage--active" : ""
          }`}
          aria-current={index === 0 ? "step" : undefined}
          key={stage}
        >
          <Typography component="span" className="checkout-stage-bar__label">
            {stage}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export default CheckoutStageBar;
