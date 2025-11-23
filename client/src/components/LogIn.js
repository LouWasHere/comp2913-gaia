import * as React from "react";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Typography from "@mui/material/Typography";
import NavBar from "./Navbar";
import { useNavigate } from "react-router-dom";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { useTheme } from "@mui/material/styles";

import { AuthContext } from "./AuthProvider";

export default function LogIn() {
  const navigate = useNavigate();
  const [openSnackbar, setSnackbar] = React.useState(false); // Presents snackbar error
  const [errorMessage, setErrorMessage] = React.useState(""); // Snackbar error message
  const [usernameError, setUsernameError] = React.useState(false); // Username error state
  const [passwordError, setPasswordError] = React.useState(false); // Password error state
  const theme = useTheme();
  const { setIsLoggedIn } = React.useContext(AuthContext); // Context to set the user as logged in

  const closeSnackbar = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbar(false);
  };

  // Handles the form submission
  const handleSubmit = async (event) => {
    event.preventDefault();

    const username = event.target.elements.username.value;
    const password = event.target.elements.password.value;

    // Sends the login request to the server
    const response = await fetch(
      `http://${window.location.hostname}:8080/auth/login`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
      },
    );

    response.text().then((text) => {
      // Try parsing the json from the backend
      try {
        let data = JSON.parse(text);

        // If response was ok then show the success popup
        if (response.ok) {
          console.log(data.success);
          setIsLoggedIn(true);
          navigate("/");

          // Open snackbar with error if unsuccessful
        } else {
          console.log(data.error);
          setErrorMessage(data.error);
          setSnackbar(true);
          // Set error states for username and password fields
          setUsernameError(true);
          setPasswordError(true);
        }

        // Throw console error if backend json incorrect
      } catch (error) {
        console.log("Invalid JSON:", text);
      }
    });
  };

  return (
    <Grid container component="main" sx={{ height: "100vh" }}>
      <NavBar />
      {/* The image background */}
      <Grid
        item
        xs={false}
        sm={4}
        md={7}
        sx={{
          backgroundImage: "url(https://source.unsplash.com/random?wallpapers)",
          backgroundRepeat: "no-repeat",
          backgroundColor: theme.palette.background.default,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      {/* The login form */}
      <Grid
        item
        xs={12}
        sm={8}
        md={5}
        component={Paper}
        elevation={6}
        square
        sx={{
          backgroundColor: theme.palette.background.default,
          backgroundImage: "none",
        }}
      >
        <Box
          sx={{
            my: 8,
            mx: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: "5%",
          }}
        >
          <Avatar sx={{ m: 1, bgcolor: "secondary.main" }}>
            <LockOutlinedIcon />
          </Avatar>
          <Typography component="h1" variant="h5">
            Log in
          </Typography>
          <Box
            component="form"
            noValidate
            onSubmit={handleSubmit}
            sx={{ mt: 1 }}
          >
            <TextField
              margin="normal"
              required
              fullWidth
              id="username"
              label="Username"
              name="username"
              autoComplete="username"
              autoFocus
              error={usernameError} // Set error state for username field
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              error={passwordError} // Set error state for password field
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
            >
              Log In
            </Button>
            <Grid container>
              <Grid item xs></Grid>
              <Grid item>
                <Link href="/register" variant="body2">
                  {"Don't have an account? Sign Up"}
                </Link>
              </Grid>
            </Grid>
          </Box>
        </Box>
      </Grid>
      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={closeSnackbar}
      >
        <Alert onClose={closeSnackbar} severity="error" sx={{ width: "100%" }}>
          {errorMessage}
        </Alert>
      </Snackbar>
    </Grid>
  );
}
