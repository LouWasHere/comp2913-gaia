import * as React from "react";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Link from "@mui/material/Link";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Navbar from "./Navbar";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { useNavigate } from "react-router-dom";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

export default function Register() {
  const navigate = useNavigate();
  const [openPopup, setPopup] = React.useState(false);
  const [openSnackbar, setSnackbar] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");

  const [username, setUsername] = React.useState("");
  const [usernameError, setUsernameError] = React.useState(false);
  const [usernameHelperText, setUsernameHelperText] = React.useState("");

  const handleUsernameChange = (event) => {
    setUsername(event.target.value);
    if (event.target.value === "") {
      setUsernameError(true);
      setUsernameHelperText("Username cannot be empty");
    } else {
      setUsernameError(false);
      setUsernameHelperText("");
    }
  };

  const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;

  const [email, setEmail] = React.useState("");
  const [emailError, setEmailError] = React.useState(false);
  const [emailHelperText, setEmailHelperText] = React.useState("");

  const handleEmailChange = (event) => {
    setEmail(event.target.value);
    if (!emailRegex.test(event.target.value)) {
      setEmailError(true);
      setEmailHelperText("Invalid email address");
    } else {
      setEmailError(false);
      setEmailHelperText("");
    }
  };

  const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{6,}$/;

  const [password, setPassword] = React.useState("");
  const [passwordError, setPasswordError] = React.useState(false);
  const [passwordHelperText, setPasswordHelperText] = React.useState("");

  const handlePasswordChange = (event) => {
    const newPassword = event.target.value;
    setPassword(newPassword);

    if (passwordRegex.test(newPassword)) {
      // Password is valid
      setPasswordError(false);
      setPasswordHelperText("");
    } else {
      // Password is invalid
      setPasswordError(true);
      setPasswordHelperText(
        "Password must be at least 6 characters long, contain at least one number, and one special character",
      );
    }
  };

  {
    /* Handles the closing the snackbar */
  }
  const closeSnackbar = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbar(false);
  };

  {
    /* Handles the dialog box for successful registration */
  }
  const closePopup = (goToLogin) => {
    setPopup(false);
    if (goToLogin) {
      navigate("/login");
    }
  };

  {
    /* Handles the form submission */
  }
  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    // Get user input from form
    const username = data.get("username");
    const email = data.get("email");
    const password = data.get("password");

    // Check if username is empty
    if (username === "") {
      setUsernameError(true);
      setUsernameHelperText("Username cannot be empty");
      return;
    }

    // Sends the registration request to the server
    const response = await fetch(
      `http://${window.location.hostname}:8080/auth/register`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `username=${encodeURIComponent(username)}&email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
      },
    );

    response.text().then((text) => {
      // Try parsing the json from the backend
      try {
        let data = JSON.parse(text);

        // If response was ok then show the success popup
        if (response.ok) {
          console.log(data.success);
          setPopup(true);

          // Open snackbar with error if unsuccessful
        } else {
          console.log(data.error);
          setErrorMessage(data.error);
          setSnackbar(true);
        }

        // Throw console error if backend json incorrect
      } catch (error) {
        console.log("Invalid JSON:", text);
      }
    });
  };

  return (
    <Container component="main" maxWidth="xs">
      <Navbar />
      <Box
        sx={{
          marginTop: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Avatar sx={{ m: 1, bgcolor: "secondary.main" }}>
          <LockOutlinedIcon />
        </Avatar>
        <Typography component="h1" variant="h5">
          Register
        </Typography>
        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                error={usernameError}
                helperText={usernameHelperText}
                autoComplete="username"
                name="username"
                required
                fullWidth
                id="username"
                label="Username"
                autoFocus
                value={username}
                onChange={handleUsernameChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                error={emailError}
                helperText={emailHelperText}
                required
                fullWidth
                id="email"
                label="Email Address"
                name="email"
                autoComplete="email"
                value={email}
                onChange={handleEmailChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                error={passwordError}
                helperText={passwordHelperText}
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="password"
                autoComplete="new-password"
                value={password}
                onChange={handlePasswordChange}
              />
            </Grid>
          </Grid>
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            Sign Up
          </Button>
          <Grid container justifyContent="flex-end">
            <Grid item>
              <Link href="/login" variant="body2">
                Already have an account? Sign in
              </Link>
            </Grid>
          </Grid>
        </Box>
      </Box>

      {/* Dialog box for successful registration */}
      <Dialog
        open={openPopup}
        onClose={closePopup}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {"Registration Successful"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Do you want to go to the login page?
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
      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={closeSnackbar}
      >
        <Alert onClose={closeSnackbar} severity="error" sx={{ width: "100%" }}>
          {errorMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
}
