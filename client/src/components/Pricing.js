import * as React from "react";
import Navbar from "./Navbar";
import {
  Box,
  Container,
  Grid,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
} from "@mui/material";
import { loadStripe } from "@stripe/stripe-js";
import { AuthContext } from "./AuthProvider";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

export default function Pricing() {
  let stripePromise;
  const { isLoggedIn } = React.useContext(AuthContext);
  const [openPopup, setPopup] = React.useState(false);
  const [selectedPlan, setSelectedPlan] = React.useState(null);
  const [selectedPriceId, setSelectedPriceId] = React.useState(null);

  const getStripe = () => {
    if (!stripePromise) {
      //loads stripe with the public key from .env
      stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);
    }
    return stripePromise;
  };

  const closePopup = async (plan) => {
    setPopup(false);
    if (plan) {
      const responseCanc = await fetch(
        `http://${window.location.hostname}:8080/cancel-subscription`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        },
      );
      //communicates with stripecall.py and passes priceID
      console.log(selectedPlan, selectedPriceId);
      const response = await fetch(
        `http://${window.location.hostname}:8080/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ selectedPriceId, selectedPlan }),
          credentials: "include",
        },
      );
      //if response is 200, gets the session id and redirects to stripe checkout
      if (response.ok) {
        const data = await response.json();
        const sessionId = data.id;

        const stripe = await getStripe();
        const { error } = await stripe.redirectToCheckout({ sessionId });

        if (error) {
          console.warn(error.message);
        }
      } else {
        console.warn("Error:" + response.statusText);
      }
      // window.location.reload();
    }
  };

  async function handleCheckout(plan) {
    let priceId;
    //button press passes which plan has been chosen and sets the priceId to the corresponding stripe price id
    switch (plan) {
      case "Free":
        priceId = process.env.REACT_APP_STRIPE_PRICE_ID_FREE;
        break;
      case "Pro":
        priceId = process.env.REACT_APP_STRIPE_PRICE_ID_PRO;
        break;
      case "Enterprise":
        priceId = process.env.REACT_APP_STRIPE_PRICE_ID_ENTERPRISE;
        break;
      default:
        return;
    }
    setSelectedPlan(plan);
    setSelectedPriceId(priceId);
    setPopup(true);
  }

  const [userData, setUserData] = React.useState({
    user_id: "",
    email: "",
    username: "",
    created_at: "",
    is_manager: "",
    membership_type: 0,
    subscription_start_date: "",
  });

  const getUserData = async () => {
    const response = await fetch(
      `http://${window.location.hostname}:8080/api/profile`,
      {
        method: "GET",
        credentials: "include",
      },
    );

    response.text().then((text) => {
      // Try parsing the json from the backend
      try {
        let data = JSON.parse(text);

        // If response was ok then set the user data accordingly
        if (response.ok) {
          console.log(data.success);
          setUserData(data);

          // Bad HTML code i.e user not found etc
        } else {
          console.log(data.error);
        }

        // Throw console error if backend json incorrect
      } catch (error) {
        console.log("Invalid JSON:", text);
      }
    });
  };

  // Get the user's data if they are logged in
  // Used to set the button of their current tier to disabled
  React.useEffect(() => {
    if (isLoggedIn) {
      getUserData();
    }
  }, [isLoggedIn]);

  return (
    <Container component="main" maxWidth="md">
      <Navbar />
      <Box
        sx={{
          marginTop: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Typography variant="h3" component="h3">
          Pricing
        </Typography>
        <Grid
          container
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          spacing={2}
          marginTop={0.3}
          marginBottom={2}
        >
          {["Free", "Pro", "Enterprise"].map((plan, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card elevation={3} sx={{ borderRadius: "20px", padding: "5px" }}>
                <CardContent>
                  <Typography variant="h5" component="h5">
                    {plan}
                  </Typography>
                  <Typography variant="h6" component="h6">
                    £{plan === "Free" ? "0" : plan === "Pro" ? "15" : "29"}
                  </Typography>
                  <Typography variant="h7" component="h7">
                    /month
                    <br />
                    <br />
                  </Typography>
                  <Typography variant="body1" component="p">
                    {plan === "Free" ? "10" : plan === "Pro" ? "25" : "50"}{" "}
                    Maximum number of tracks
                  </Typography>
                </CardContent>
                <CardActions>
                  {isLoggedIn && (
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => handleCheckout(plan)}
                      fullWidth
                      disabled={index + 1 === userData.membership_type}
                    >
                      {index + 1 === userData.membership_type
                        ? "Currently on this plan"
                        : `Purchase ${plan}`}
                    </Button>
                  )}
                  {!isLoggedIn && (
                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      disabled
                    >
                      Log in to purchase
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
        <Dialog
          open={openPopup}
          onClose={closePopup}
          aria-labelledby="form-dialog-title"
        >
          <DialogTitle id="form-dialog-title">Change Subscription</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Changing your subscription will cancel your current subscription
              if you have one. Are you sure you would like to change your
              subscription? If checkout fails, you will be reverted to the
              trial.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => closePopup(false)} color="primary">
              Back
            </Button>
            <Button onClick={() => closePopup(true)} color="primary" autoFocus>
              Buy
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
}
