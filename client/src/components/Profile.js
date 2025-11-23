import React, { useState } from "react";
import {
  Typography,
  Container,
  Box,
  Tabs,
  Tab,
  Grid,
  Paper,
  Avatar,
  Button,
} from "@mui/material";
import ResponsiveAppBar from "./Navbar";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./AuthProvider";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

export default function ProfilePage() {
  const [value, setValue] = useState(0);
  const navigate = useNavigate();
  const { isLoggedIn } = React.useContext(AuthContext);
  const [openPopup, setPopup] = React.useState(false);
  const [trackCount, setTrackCount] = useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  // Get the current number of tracks a user has stored
  const getUserTrackCount = async () => {
    const response = await fetch(
      `http://${window.location.hostname}:8080/api/map/track_count`,
      { credentials: "include" },
    );
    const data = await response.json();

    if (data.error) {
      console.error(data.error);
      return -1;
    } else {
      console.log("Track count: " + data.track_count);
      return data.track_count;
    }
  };

  async function handleCancelSubscription() {
    //communicates with stripecall.py
    const response = await fetch(
      `http://${window.location.hostname}:8080/cancel-subscription`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      },
    );
  }

  const closePopup = (cancelSubscription) => {
    setPopup(false);
    if (cancelSubscription) {
      handleCancelSubscription();
      window.location.reload();
    }
  };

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

  // Redirect to login if not logged in
  // Then get the user data
  React.useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
    }

    getUserData();
  }, [isLoggedIn, navigate]);

  React.useEffect(() => {
    if (isLoggedIn) {
      getUserTrackCount().then(setTrackCount);
    }
  }, [isLoggedIn]);

  return (
    <Container component="main" maxWidth="md">
      <ResponsiveAppBar />
      <Box
        sx={{
          marginTop: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Tabs
          value={value}
          onChange={handleChange}
          variant="fullWidth"
          indicatorColor="primary"
          textColor="primary"
          aria-label="profile tabs"
        >
          {userData.membership_type !== 0 && <Tab label="Profile" />}
          {userData.membership_type !== 0 && <Tab label="Settings" />}
          {/* Add more tabs as needed */}
        </Tabs>
        {userData.membership_type === 0 && (
          <Typography variant="h5" align="center" style={{ marginTop: -25 }}>
            Profile
          </Typography>
        )}
        {value === 0 && (
          <Paper
            elevation={3}
            sx={{ padding: 2, marginTop: 2, borderRadius: 5 }}
          >
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Avatar sx={{ width: 60, height: 60, margin: "auto" }}>
                  {userData.username !== ""
                    ? userData.username[0].toUpperCase()
                    : ""}
                </Avatar>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="h6" align="center">
                  Username: {userData.username}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="h6" align="center">
                  Email: {userData.email}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="h6" align="center">
                  Account created at: {userData.created_at}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="h6" align="center">
                  Membership type:
                  {userData.membership_type === 0
                    ? " Trial"
                    : userData.membership_type === 1
                      ? " Free"
                      : userData.membership_type === 2
                        ? " Pro"
                        : userData.membership_type === 3
                          ? " Enterprise"
                          : "Unknown"}
                </Typography>
              </Grid>
              {userData.membership_type !== 0 && (
                <Grid item xs={12}>
                  <Typography variant="h6" align="center">
                    Subscription started at: {userData.subscription_start_date}
                  </Typography>
                </Grid>
              )}
              <Grid item xs={12}>
                <Typography variant="h6" align="center">
                  Track count: {trackCount} /
                  {userData.membership_type === 0
                    ? " 1"
                    : userData.membership_type === 1
                      ? " 10"
                      : userData.membership_type === 2
                        ? " 25"
                        : userData.membership_type === 3
                          ? " 50"
                          : "Unknown"}
                </Typography>
              </Grid>
              {/* Add more user information as needed */}
            </Grid>
          </Paper>
        )}
        {value === 1 && userData.membership_type !== 0 && (
          <>
            <Typography>
              <br />
            </Typography>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => setPopup(true)}
            >
              <Typography>Cancel Subscription</Typography>
            </Button>
          </>
        )}
        <Dialog
          open={openPopup}
          onClose={closePopup}
          aria-labelledby="form-dialog-title"
        >
          <DialogTitle id="form-dialog-title">Cancel Subscription</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you would like to cancel your subscription?
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => closePopup(false)} color="primary">
              No
            </Button>
            <Button onClick={() => closePopup(true)} color="primary" autoFocus>
              Yes
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
}
