import * as React from "react";
import { useTheme } from "@mui/material/styles";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Navbar from "./Navbar";
import { useNavigate } from "react-router-dom";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import IconButton from "@mui/material/IconButton";
import SearchIcon from "@mui/icons-material/Search";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { PieChart } from "@mui/x-charts/PieChart";
import { LineChart } from "@mui/x-charts/LineChart";

import { AuthContext } from "./AuthProvider";

export default function Dashboard() {
  const navigate = useNavigate();
  const [openSnackbar, setSnackbar] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const { isLoggedIn } = React.useContext(AuthContext);
  const [isLoading, setIsLoading] = React.useState(true); // State to track loading status
  const [chartLoading, setChartLoading] = React.useState(true);
  const [lineChartData, setLineChartData] = React.useState(null);
  const [pieChartData, setPieChartData] = React.useState(null);
  const [userNotFound, setUserNotFound] = React.useState(false);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [resultDialog, setResultDialog] = React.useState(false);
  const [username, setUsername] = React.useState("");
  const [tier, setTier] = React.useState("");
  const [price = 0, setPrice] = React.useState("");
  const [admin, setAdmin] = React.useState(false);
  const theme = useTheme();

  const inputRef = React.useRef();

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleDialogEntered = () => {
    console.log("Dialog entered");
    setResultDialog(true);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setResultDialog(false);
    setUserNotFound(false); // Reset the userNotFound state when the dialog is closed
  };

  const closeSnackbar = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbar(false);
  };

  function generateChartData(data) {
    var subscriptions = data.memberships;
    var currentDate = new Date();

    var millisecondsPerWeek = 1000 * 60 * 60 * 24 * 7;

    var lineChartData = new Array(3);
    var pieChartData = [0, 0, 0];

    for (var i = 0; i < 3; i++) {
      lineChartData[i] = new Array(52);
      for (var j = 0; j < 52; j++) {
        lineChartData[i][j] = 0;
      }
    }

    for (var i = 0; i < subscriptions.length; i++) {
      var subscription = subscriptions[i];
      var startDate = new Date(subscription.start_date);

      pieChartData[subscription.tier - 1] += 1;

      var weeks =
        Math.floor((currentDate - startDate) / millisecondsPerWeek) - 1;

      for (var j = weeks; j < 52; j += 4) {
        switch (subscription.tier) {
          case 1:
            lineChartData[0][j] += 0;
            break;
          case 2:
            lineChartData[1][j] += 15;
            break;
          case 3:
            lineChartData[2][j] += 29;
            break;
          default:
            break;
        }
      }
    }
    setLineChartData(lineChartData);
    setPieChartData(pieChartData);
    setChartLoading(false);
  }

  React.useEffect(() => {
    const fetchData = async () => {
      const response = await fetch(
        `http://${window.location.hostname}:8080/api/profile/`,
        {
          method: "GET",
          credentials: "include",
        },
      );

      response.text().then((text) => {
        // Try parsing the json from the backend
        try {
          let data = JSON.parse(text);

          // If response was ok then show the groups table
          if (response.ok) {
            if (data.is_manager !== 1) {
              navigate("/");
            } else {
              setAdmin(true);
            }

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
    if (!isLoggedIn) {
      navigate("/login");
    }

    fetchData();
    setIsLoading(false);
  }, [isLoggedIn, navigate, admin]);

  React.useEffect(() => {
    const handleGetAllMembership = async () => {
      const response = await fetch(
        `http://${window.location.hostname}:8080/api/membership/count`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );

      response.text().then((text) => {
        // Try parsing the json from the backend
        try {
          let data = JSON.parse(text);

          // If response was ok then close dialog and refresh groups list
          if (response.ok) {
            generateChartData(data);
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

    handleGetAllMembership();
  }, []);

  const handleGetMembershipType = async () => {
    const response = await fetch(
      `http://${window.location.hostname}:8080/api/subscriptions/user`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `username=${encodeURIComponent(username)}`,
      },
    );

    response.text().then((text) => {
      // Try parsing the json from the backend
      try {
        let data = JSON.parse(text);

        if (response.ok) {
          switch (data.tier) {
            case 0:
              setTier("Free");
              setPrice("£0.00");
              break;
            case 1:
              setTier("Pro");
              setPrice("£15.00");
              break;
            case 2:
              setTier("Enterprise");
              setPrice("£29.00");
              break;
            default:
              setTier("Error: Invalid Tier");
              setPrice("Error");
              break;
          }
          setResultDialog(true);
          setOpenDialog(false);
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

  if (isLoading || chartLoading || !admin) {
    return <div>Loading...</div>;
  }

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
                      Dashboard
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
                      <SearchIcon
                        sx={{
                          fontSize: 40,
                          color: theme.palette.primary.main,
                        }}
                      />
                    </IconButton>
                  </Grid>
                </Grid>
              </Box>
            </ListItem>
          </List>
        </Box>
      </Box>
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        onEntered={handleDialogEntered}
        aria-labelledby="form-dialog-title"
      >
        <DialogTitle id="form-dialog-title">
          Get User Subscription Tier
        </DialogTitle>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleGetMembershipType();
            if (resultDialog) {
              setResultDialog(true);
            }
          }}
        >
          <DialogContent>
            <DialogContentText>Please enter the user.</DialogContentText>
            <TextField
              autoFocus
              margin="dense"
              id="Username"
              label="Username"
              type="text"
              fullWidth
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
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
              Submit
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <Dialog
        open={resultDialog}
        onClose={handleCloseDialog}
        aria-labelledby="form-dialog-title"
      >
        <DialogTitle id="form-dialog-title">
          {username}'s Membership Tier
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {tier} tier at {price}
          </DialogContentText>
          <DialogActions>
            <Button onClick={handleCloseDialog} color="primary">
              Close
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog>
      <PieChart
        series={[
          {
            data: [
              {
                id: 0,
                value: pieChartData[0],
                label: `Free £0.00`,
              },
              {
                id: 1,
                value: pieChartData[1],
                label: `Pro £${pieChartData[1] * 15}.00`,
              },
              {
                id: 2,
                value: pieChartData[2],
                label: `Enterprise £${pieChartData[2] * 29}.00`,
              },
            ],
          },
        ]}
        height={400}
        width={400}
      />
      <LineChart
        series={[
          {
            data: lineChartData[0],
          },
          {
            data: lineChartData[1],
          },
          {
            data: lineChartData[2],
          },
        ]}
        height={400}
        width={800}
      />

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
