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
import GroupIcon from "@mui/icons-material/Group";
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
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "./AuthProvider";

export default function Groups() {
  const [openSnackbar, setSnackbar] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [openCreateDialog, setOpenCreateDialog] = React.useState(false);
  const [openJoinDialog, setOpenJoinDialog] = React.useState(false);
  const [openCodeDialog, setOpenCodeDialog] = React.useState(false);
  const { isLoggedIn } = React.useContext(AuthContext);
  const [groupId, setGroupId] = React.useState("");
  const [groups, setGroups] = React.useState([]); // List of groups [group1, group2, ...
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = React.useState("");

  const inputRef = React.useRef();

  const handleOpenJoinDialog = () => {
    setOpenJoinDialog(true);
  };

  const handleOpenCreateDialog = () => {
    setOpenCreateDialog(true);
  };

  const handleOpenCodeDialog = () => {
    setOpenCodeDialog(true);
  };

  const handleDialogEntered = () => {
    if (inputRef.current) {
      inputRef.current.focus();
      fetchGroups();
    }
  };

  const handleCloseJoinDialog = () => {
    setOpenJoinDialog(false);
    fetchGroups();
  };

  const handleCloseCreateDialog = () => {
    setOpenCreateDialog(false);
    fetchGroups();
  };

  const handleCloseCodeDialog = () => {
    setOpenCodeDialog(false);
    fetchGroups();
  };

  const closeSnackbar = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbar(false);
  };

  const handleCreateGroup = async () => {
    const response = await fetch(
      `http://${window.location.hostname}:8080/api/groups/create`,
      {
        method: "POST",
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
          setGroupId(data.code);
          console.log(data.success);
          setOpenCreateDialog(false);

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

  const handleJoinGroup = async () => {
    const response = await fetch(
      `http://${window.location.hostname}:8080/api/groups/join`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `group_id=${encodeURIComponent(groupId)}`,
      },
    );

    response.text().then((text) => {
      // Try parsing the json from the backend
      try {
        let data = JSON.parse(text);

        // If response was ok then close dialog and refresh groups list
        if (response.ok) {
          console.log(data.success);
          setOpenJoinDialog(false);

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

    fetchGroups();
  };

  const fetchGroups = async () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    const response = await fetch(
      `http://${window.location.hostname}:8080/api/groups/list_groups`,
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
          console.log(data.success);
          let sortedGroups = data.groups.sort(); // Sort the groups
          setGroups(sortedGroups);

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

  // Redirect to login if not logged in
  React.useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
    }

    fetchGroups();
  }, [isLoggedIn, navigate]);

  // Focus on input when dialog is opened
  React.useEffect(() => {
    if (openJoinDialog && inputRef.current) {
      inputRef.current.focus();
    }
  }, [openJoinDialog]);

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
                      Groups
                    </Typography>
                  </Grid>

                  <Grid item>
                    <IconButton
                      color="primary"
                      onClick={handleOpenJoinDialog}
                      sx={{
                        boxShadow: 3,
                        marginRight: 4,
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
                      <GroupAddIcon
                        sx={{ fontSize: 40, color: theme.palette.primary.main }}
                      />
                    </IconButton>
                    <IconButton
                      color="primary"
                      onClick={handleOpenCreateDialog}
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
              label="Search Groups"
              type="text"
              fullWidth
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {groups.length === 0 ? (
              <ListItem>
                <ListItemText primary="No groups found" />
              </ListItem>
            ) : (
              groups
                .filter((group) =>
                  group.toLowerCase().includes(searchTerm.toLowerCase()),
                ) // Filter usernames based on search term
                .map((group, index) => (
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
                          <Avatar>
                            <GroupIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText primary={group} />
                      </ListItem>
                    </Paper>
                  </Box>
                ))
            )}
          </List>
        </Box>
      </Box>
      <Dialog
        open={openJoinDialog}
        onClose={handleCloseJoinDialog}
        onEntered={handleDialogEntered}
        aria-labelledby="form-dialog-title"
      >
        <DialogTitle id="form-dialog-title">Join Group</DialogTitle>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleJoinGroup();
            fetchGroups();
          }}
        >
          <DialogContent>
            <DialogContentText>Enter the Group Code</DialogContentText>
            <TextField
              autoFocus
              margin="dense"
              id="groupId"
              label="Group Code"
              type="text"
              fullWidth
              value={groupId}
              onChange={(e) => {
                setGroupId(e.target.value);
              }}
              inputRef={inputRef}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseJoinDialog} color="primary">
              Cancel
            </Button>
            <Button type="submit" color="primary">
              Join
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <Dialog
        open={openCreateDialog}
        onClose={handleOpenCodeDialog}
        onEntered={handleDialogEntered}
        aria-labelledby="form-dialog-title"
      >
        <DialogTitle id="form-dialog-title">Create Group</DialogTitle>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreateGroup();
            fetchGroups();
            handleOpenCodeDialog();
          }}
        >
          <DialogContent>
            <DialogContentText>
              Are you sure you want to create a group?
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseCreateDialog} color="primary">
              Cancel
            </Button>
            <Button type="submit" color="primary">
              Create
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <Dialog
        open={openCodeDialog}
        onClose={handleCloseCodeDialog}
        aria-labelledby="form-dialog-title"
      >
        <DialogTitle id="form-dialog-title">Group Created</DialogTitle>
        <form
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <DialogContent>
            <DialogContentText>CODE: {groupId}</DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseCodeDialog} color="primary">
              Close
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
