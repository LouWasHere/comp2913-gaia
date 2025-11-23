import * as React from "react";
import { useTheme } from "@mui/material/styles";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Navbar from "./Navbar";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
import Avatar from "@mui/material/Avatar";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import ListItemText from "@mui/material/ListItemText";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "./AuthProvider";

export default function Friends() {
  const [openSnackbar, setSnackbar] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [usernames, setUsernames] = React.useState([]);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [friendUsername, setFriendUsername] = React.useState("");
  const { isLoggedIn } = React.useContext(AuthContext);
  const theme = useTheme();
  const navigate = useNavigate();
  const [userNotFound, setUserNotFound] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  const inputRef = React.useRef();

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleDialogEntered = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setUserNotFound(false); // Reset the userNotFound state when the dialog is closed
  };

  const closeSnackbar = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbar(false);
  };

  const fetchUsernames = async () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    const response = await fetch(
      `http://${window.location.hostname}:8080/api/friends/`,
      {
        method: "GET",
        credentials: "include",
      },
    );

    response.text().then((text) => {
      // Try parsing the json from the backend
      try {
        let data = JSON.parse(text);

        // If response was ok then show the friends table
        if (response.ok) {
          console.log(data.success);
          let sortedUsernames = data.usernames.sort(); // Sort the usernames
          setUsernames(sortedUsernames);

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

  const handleAddFriend = async () => {
    const response = await fetch(
      `http://${window.location.hostname}:8080/api/friends/add`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `username=${encodeURIComponent(friendUsername)}`,
      },
    );

    response.text().then((text) => {
      // Try parsing the json from the backend
      try {
        let data = JSON.parse(text);

        // If response was ok then close dialog and refresh friends list
        if (response.ok) {
          console.log(data.success);
          setOpenDialog(false);
          fetchUsernames();
          setUserNotFound(false); // Reset the userNotFound state

          // Open snackbar with error if unsuccessful
        } else {
          console.log(data.error);
          setErrorMessage(data.error);
          setSnackbar(true);
          setUserNotFound(true); // Set the userNotFound state to true
        }

        // Throw console error if backend json incorrect
      } catch (error) {
        console.log("Invalid JSON:", text);
      }
    });
  };

  // Redirect to login if not logged in
  React.useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
    }

    fetchUsernames();
  }, [isLoggedIn, navigate]);

  // Focus on input when dialog is opened
  React.useEffect(() => {
    if (openDialog && inputRef.current) {
      inputRef.current.focus();
    }
  }, [openDialog]);

  return (
    <Container component="main">
      <Navbar />
      <Box
        sx={{
          marginTop: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
        }}
      >
        <Box width="100%">
          <List>
            <ListItem>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                }}
              >
                <Grid
                  container
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Grid item>
                    <Typography component="h3" variant="h3">
                      Friends
                    </Typography>
                  </Grid>

                  <Grid item>
                    <IconButton
                      color="primary"
                      onClick={handleOpenDialog}
                      sx={{
                        boxShadow: 3,
                        backgroundColor:
                          theme.palette.mode === "dark"
                            ? theme.palette.grey[800]
                            : theme.palette.common.white,
                        "&:hover": {
                          backgroundColor:
                            theme.palette.mode === "dark"
                              ? theme.palette.grey[700]
                              : theme.palette.grey[200],
                        },
                      }}
                    >
                      <AddIcon
                        sx={{ fontSize: 40, color: theme.palette.primary.main }}
                      />
                    </IconButton>
                  </Grid>
                </Grid>
              </Box>
            </ListItem>
            <TextField
              autoFocus
              margin="dense"
              id="searchTerm"
              label="Search Friends"
              type="text"
              fullWidth
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {usernames.length === 0 ? (
              <ListItem>
                <ListItemText primary="No friends found" />
              </ListItem>
            ) : (
              usernames
                .filter((username) =>
                  username.toLowerCase().includes(searchTerm.toLowerCase()),
                ) // Filter usernames based on search term
                .map((username, index) => (
                  <Box key={index} width="100%">
                    <Paper
                      elevation={3}
                      sx={{
                        my: 1,
                        borderRadius: 5,
                        overflow: "hidden",
                        width: "100%",
                      }}
                    >
                      <ListItem
                        sx={{
                          width: "100%",
                          bgcolor:
                            theme.palette.mode === "dark"
                              ? theme.palette.common
                              : theme.palette.common,
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar>{username[0].toUpperCase()}</Avatar>
                        </ListItemAvatar>
                        <ListItemText primary={username} />
                      </ListItem>
                    </Paper>
                  </Box>
                ))
            )}
          </List>
        </Box>
      </Box>
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        onEntered={handleDialogEntered}
        aria-labelledby="form-dialog-title"
      >
        <DialogTitle id="form-dialog-title">Add Friend</DialogTitle>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddFriend();
          }}
        >
          <DialogContent>
            <DialogContentText>
              Please enter the username of the friend you want to add.
            </DialogContentText>
            <TextField
              autoFocus
              margin="dense"
              id="friendUsername"
              label="Friend's Username"
              type="text"
              fullWidth
              value={friendUsername}
              onChange={(e) => {
                setFriendUsername(e.target.value);
                setUserNotFound(false); // Reset the userNotFound state when the input is changed
              }}
              inputRef={inputRef}
              error={userNotFound} // Apply the error style conditionally
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog} color="primary">
              Cancel
            </Button>
            <Button type="submit" color="primary">
              Add
            </Button>
          </DialogActions>
        </form>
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
