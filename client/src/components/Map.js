import React, { useState, useContext, useEffect, useRef } from "react";
import {
  Box,
  CircularProgress,
  SwipeableDrawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
} from "@mui/material";
import { LineChart } from "@mui/x-charts";
import SsidChartIcon from "@mui/icons-material/SsidChart";
import MenuIcon from "@mui/icons-material/Menu";
import { Navigate } from "react-router-dom";
import ResponsiveAppBar from "./Navbar";
import { AuthContext } from "./AuthProvider";
import SpeedDial from "@mui/material/SpeedDial";
import SpeedDialAction from "@mui/material/SpeedDialAction";
import SpeedDialIcon from "@mui/material/SpeedDialIcon";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import DialogIcon from "@mui/icons-material/Forum";
import Snackbar from "@mui/material/Snackbar";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import PersonIcon from "@mui/icons-material/Person";
import GroupIcon from "@mui/icons-material/Group";
import TrackIcon from "@mui/icons-material/TrackChanges";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import Collapse from "@mui/material/Collapse";

export default function LandingPage() {
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [openFriendsDrawer, setOpenFriendsDrawer] = useState(false);
  const [openGroupsDrawer, setOpenGroupsDrawer] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { isLoggedIn } = useContext(AuthContext);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const [friendsSpeedDialOpen, setFriendsSpeedDialOpen] = useState(false);
  const [drawerItems, setDrawerItems] = useState([]);
  const [friendsDrawerItems, setFriendsDrawerItems] = useState([]);
  const [groupsDrawerItems, setGroupsDrawerItems] = useState([]);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [openLimitSnackbar, setOpenLimitSnackbar] = useState(false);
  const [openErrorSnackbar, setOpenErrorSnackbar] = useState(false);
  const [openStats, setOpenStats] = useState(false);
  const fileInputRef = useRef(null);
  const [altitudes, setAltitudes] = useState([]);
  const [distance, setDistance] = useState("");
  const [duration, setDuration] = useState("");
  const [day, setDay] = useState("");
  const [contextMenu, setContextMenu] = React.useState(null);
  const [openRename, setOpenRename] = React.useState(false);
  const [newName, setNewName] = React.useState("");
  const [selectedUserID, setSelectedUserID] = useState(null);
  const [selectedTrackID, setSelectedTrackID] = useState(null);
  const [areYousure, setAreYouSure] = useState(false);
  const [openGroup, setOpenGroup] = React.useState([]);
  const [openUser, setOpenUser] = React.useState([]);

  const handleGroupClick = (i) => {
    setOpenGroup((prevOpen) => {
      const newOpen = [...prevOpen];
      newOpen[i] = !newOpen[i];
      return newOpen;
    });
  };

  const handleUserClick = (j) => {
    setOpenUser((prevOpenUser) => {
      const newOpenUser = [...prevOpenUser];
      newOpenUser[j] = !newOpenUser[j];
      return newOpenUser;
    });
  };

  const handleRenameOpen = () => {
    setOpenRename(true);
  };

  const handleRenameClose = () => {
    setOpenRename(false);
  };

  const handleContextMenu = (event, trackID, userID) => {
    event.preventDefault();
    setSelectedUserID(userID);
    setSelectedTrackID(trackID);
    setContextMenu({
      mouseX: event.clientX + 2,
      mouseY: event.clientY - 6,
    });
  };

  const handleContextClose = () => {
    setContextMenu(null);
  };

  const speedDialActions = [
    { icon: <FileUploadIcon />, name: "Upload New Track File" },
    { icon: <SsidChartIcon />, name: "View Track Statistics" },
    { icon: <MenuIcon />, name: "Select Track to View" },
  ];

  const friendsSpeedDialActions = [
    { icon: <PersonIcon />, name: "Overlay Friends' Tracks" },
    { icon: <GroupIcon />, name: "Overlay Group Tracks" },
  ];

  const handleStatsOpen = () => {
    setOpenStats(true);
  };

  const handleStatsClose = () => {
    setOpenStats(false);
  };

  const handleOpen = () => {
    setSpeedDialOpen(true);
  };

  const handleClose = () => {
    setSpeedDialOpen(false);
  };

  const handleOpenFriends = () => {
    setFriendsSpeedDialOpen(true);
  };

  const handleCloseFriends = () => {
    setFriendsSpeedDialOpen(false);
  };

  const handleOpenGroups = () => {
    setOpenGroupsDrawer(true);
  };

  const handleCloseGroups = () => {
    setOpenGroupsDrawer(false);
  };

  // Get the membership type of a user
  const getMembershipType = async () => {
    const response = await fetch(
      `http://${window.location.hostname}:8080/api/membership/get`,
      { credentials: "include" },
    );
    const data = await response.json();

    if (data.error) {
      console.error(data.error);
      return null;
    } else {
      console.log(data.membership_type);
      return data.membership_type;
    }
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

  // Get the maximum number of tracks a user can store based on their membership type
  const getMaxTrackCount = async () => {
    const membershipType = await getMembershipType();
    console.log("Membership type:", membershipType);
    switch (membershipType) {
      case 0:
        return 1;
      case 1:
        return 10;
      case 2:
        return 25;
      case 3:
        return 50;
      default:
        return 0;
    }
  };

  const handleFileUpload = async (file) => {
    const currentTrackCount = await getUserTrackCount();
    const maxTrackCount = await getMaxTrackCount();

    if (currentTrackCount >= maxTrackCount) {
      console.error("Track limit");
      setOpenLimitSnackbar(true);
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    fetch(`http://${window.location.hostname}:8080/api/map/upload_file`, {
      method: "POST",
      body: formData,
      credentials: "include",
    })
      .then(async (response) => {
        // Clone the response to not interfere with the json() call
        const responseClone = response.clone();
        try {
          return await response.json();
        } catch {
          try {
            return await responseClone.text();
          } catch {
            console.error("Failed to parse server response");
            return null;
          }
        }
      })
      .then((data) => {
        if (data === null) {
          console.error("Server response could not be parsed");
          setOpenErrorSnackbar(true);
        } else if (typeof data === "string") {
          console.error("Failed to parse response as JSON:", data);
          setOpenErrorSnackbar(true);
        } else {
          console.log(data);
          setOpenSnackbar(true); // Handle successful file upload here
          window.location.reload(); // Automatically reload page
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        setOpenErrorSnackbar(true);
      });
  };

  const handleAction = (actionName) => {
    if (actionName === "Upload New Track File") {
      fileInputRef.current.click();
    } else if (actionName === "View Track Statistics") {
      setOpenStats(true);
    } else if (actionName === "Select Track to View") {
      setOpen(true); // Open the SwipeableDrawer
    } else if (actionName === "Overlay Friends' Tracks") {
      console.log("Opening friends' tracks drawer...");
      setOpenFriendsDrawer(true); // Open the SwipeableDrawer
    } else if (actionName === "Overlay Group Tracks") {
      setOpenGroupsDrawer(true); // Open the SwipeableDrawer
    }
  };

  React.useEffect(() => {
    setOpenGroup(new Array(groupsDrawerItems.length).fill(false));
  }, [groupsDrawerItems]);

  React.useEffect(() => {
    setOpenUser(
      groupsDrawerItems.map((group) =>
        new Array(group.members.length).fill(false),
      ),
    );
  }, [groupsDrawerItems]);

  useEffect(() => {
    console.log("Fetching track list from API...");
    fetch(`http://${window.location.hostname}:8080/api/map/tracks`, {
      credentials: "include",
    })
      .then((response) => response.json())
      .then((data) => {
        console.log("Data from API:", data);
        if (data.error) {
          console.error("Error fetching tracks:", data.error);
        } else if (data.tracks.length === 0) {
          console.log("No tracks found for this user.");
          setDialogOpen(true); // Open the dialog
        } else {
          setDrawerItems(data.tracks);
        }
      })
      .catch((error) => console.error("My Error:", error));

    console.log("Fetching friends' and groups track list from API...");
    fetch(`http://${window.location.hostname}:8080/api/map/friends-list`, {
      credentials: "include",
    })
      .then((response) => response.json())
      .then((data) => {
        console.log("Data from API:", data);
        if (data.error) {
          console.error("Error fetching friends:", data.error);
        } else if (data.friends_tracks.length === 0) {
          console.log("No friends found for this user.");
        } else {
          setFriendsDrawerItems(data.friends_tracks);
        }
      })
      .catch((error) => console.error("My Error:", error));

    fetch(`http://${window.location.hostname}:8080/api/map/groups-list`, {
      credentials: "include",
    })
      .then((response) => response.json())
      .then((data) => {
        console.log("Data from API:", data);
        if (data.error) {
          console.error("Error fetching groups:", data.error);
        } else if (data.groups.length === 0) {
          console.log("No groups found for this user.");
        } else {
          setGroupsDrawerItems(data.groups);
        }
      })
      .catch((error) => console.error("My Error:", error));

    console.log("Fetching track statistics from API...");
    fetch(`http://${window.location.hostname}:8080/api/map/altitudes`, {
      credentials: "include",
    })
      .then((response) => response.text()) // get response text
      .then((text) => {
        console.log("Altitudes response text:", text);
        return JSON.parse(text); // parse text as JSON
      })
      .then((data) => {
        console.log("Altitudes data:", data);
        setAltitudes(data.altitudes);
      })
      .catch((error) => console.error("Error:", error));

    fetch(`http://${window.location.hostname}:8080/api/map/distance`, {
      credentials: "include",
    })
      .then((response) => response.json())
      .then((data) => {
        console.log("Distance data:", data);
        setDistance(data);
      })
      .catch((error) => console.error("Error:", error));

    fetch(`http://${window.location.hostname}:8080/api/map/duration`, {
      credentials: "include",
    })
      .then((response) => response.json())
      .then((data) => {
        console.log("Duration data:", data);
        setDuration(data);
      })
      .catch((error) => console.error("Error:", error));

    fetch(`http://${window.location.hostname}:8080/api/map/day`, {
      credentials: "include",
    })
      .then((response) => response.json())
      .then((data) => {
        console.log("Day data:", data);
        setDay(data);
      })
      .catch((error) => console.error("Error:", error));
  }, []);

  if (!isLoggedIn) {
    return <Navigate to="/login" />;
  }

  const toggleDrawer = (open) => (event) => {
    if (event && event.type === "keydown" && event.key === "Tab") {
      return;
    }
    console.log("Toggling drawer");
    setOpen(open);
  };

  const toggleFriendsDrawer = (open) => (event) => {
    if (event && event.type === "keydown" && event.key === "Shift") {
      return;
    }
    console.log("Toggling friends drawer");
    setOpenFriendsDrawer(open);
  };

  const toggleGroupsDrawer = (open) => (event) => {
    if (event && event.type === "keydown" && event.key === "Alt") {
      return;
    }
    console.log("Toggling friends drawer");
    setOpenGroupsDrawer(open);
  };

  const handleItemClick = (track_number) => {
    fetch(`http://${window.location.hostname}:8080/api/map/clear-tracks`, {
      method: "POST",
      credentials: "include",
    });
    fetch(`http://${window.location.hostname}:8080/api/map/select-track`, {
      credentials: "include",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ track_number }),
    })
      .then((response) => response.json())
      .then((data) => {
        console.log(data.message);
        window.location.reload();
      });
  };

  const drawer = (
    <div
      role="presentation"
      onClick={() => toggleDrawer(false)}
      onKeyDown={(event) => {
        if (event.key === "Tab") {
          return;
        }
        toggleDrawer(false);
      }}
    >
      <List>
        {drawerItems.length > 0 ? (
          drawerItems.map((item, index) => (
            <ListItem
              button
              key={index}
              onClick={() => handleItemClick(item.trackID)}
              onContextMenu={(event) =>
                handleContextMenu(event, item.trackID, item.userID)
              }
            >
              <ListItemText primary={item.trackName} secondary={item.trackID} />
            </ListItem>
          ))
        ) : (
          <ListItem>
            <ListItemText primary="No tracks available. Add some to populate this menu." />
          </ListItem>
        )}
      </List>
    </div>
  );

  const friendsDrawer = (
    <div
      role="presentation"
      onClick={() => toggleFriendsDrawer(false)}
      onKeyDown={(event) => {
        if (event.key === "Shift") {
          return;
        }
        toggleFriendsDrawer(false);
      }}
    >
      <List>
        {friendsDrawerItems.length > 0 ? (
          friendsDrawerItems.map((item, index) => (
            <ListItem
              button
              key={index}
              onClick={() => alternativeHandleDisplayOnTop(item[3], item[1])}
            >
              <ListItemText primary={item[2]} secondary={item[0]} />
            </ListItem>
          ))
        ) : (
          <ListItem>
            <ListItemText primary="No friends available. Add some to populate this menu." />
          </ListItem>
        )}
      </List>
    </div>
  );

  const groupsDrawer = (
    <div
      role="presentation"
      onClick={() => toggleGroupsDrawer(false)}
      onKeyDown={(event) => {
        if (event.key === "Shift") {
          return;
        }
        toggleGroupsDrawer(false);
      }}
    >
      <List>
        {groupsDrawerItems.length > 0 ? (
          groupsDrawerItems.map((group, i) => (
            <div key={i}>
              <ListItem button onClick={() => handleGroupClick(i)}>
                <ListItemIcon>
                  <GroupIcon />
                </ListItemIcon>
                <ListItemText primary={group.id} />
                {openGroup[i] ? <ExpandLess /> : <ExpandMore />}
              </ListItem>
              <Collapse in={openGroup[i]} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {group.members.map((user, j) => (
                    <div key={j}>
                      <ListItem button onClick={() => handleUserClick(j)}>
                        <ListItemIcon>
                          <TrackIcon />
                        </ListItemIcon>
                        <ListItemText primary={user.name} />
                        {openUser[j] ? <ExpandLess /> : <ExpandMore />}
                      </ListItem>
                      <Collapse in={openUser[j]} timeout="auto" unmountOnExit>
                        <List component="div" disablePadding>
                          {user.track_ids.map((track, k) => (
                            <ListItem
                              button
                              key={k}
                              onClick={() =>
                                alternativeHandleDisplayOnTop(
                                  track.id,
                                  track.user_id,
                                )
                              }
                            >
                              <ListItemText
                                primary={track.name}
                                secondary={`Track ID: ${track.id}`}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Collapse>
                    </div>
                  ))}
                </List>
              </Collapse>
            </div>
          ))
        ) : (
          <ListItem>
            <ListItemText primary="No groups available. Add some to populate this menu." />
          </ListItem>
        )}
      </List>
    </div>
  );

  const handleDisplayOnTop = async () => {
    // Close the context menu
    // const { trackID, userID } = contextMenu;
    setContextMenu(null);

    // Clear the tracks queue by sending a POST request to the server endpoint
    await fetch(
      `http://${window.location.hostname}:8080/api/map/clear-tracks`,
      {
        method: "POST",
        credentials: "include",
      },
    );

    // Add the clicked track to the queue by sending a POST request to the server endpoint
    const trackData = { user_id: selectedUserID, track_id: selectedTrackID };
    await fetch(`http://${window.location.hostname}:8080/api/map/add-track`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(trackData),
    });

    // Refresh the page
    window.location.reload();
  };

  const alternativeHandleDisplayOnTop = async (trackID, userID) => {
    // Clear the tracks queue by sending a POST request to the server endpoint
    await fetch(
      `http://${window.location.hostname}:8080/api/map/clear-tracks`,
      {
        method: "POST",
        credentials: "include",
      },
    );

    // Add the clicked track to the queue by sending a POST request to the server endpoint
    const trackData = { user_id: userID, track_id: trackID };
    await fetch(`http://${window.location.hostname}:8080/api/map/add-track`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(trackData),
    });

    // Refresh the page
    window.location.reload();
  };

  const handleRenameTrack = () => {
    // Close the context menu
    setContextMenu(null);

    // Open the dialog
    handleRenameOpen();
  };

  const handleAreYouSure = () => {
    // Close the context menu
    setContextMenu(null);

    // Open the dialog
    setAreYouSure(true);
  };

  const handleDownloadTrack = async () => {
    const response = await fetch(
      `http://${window.location.hostname}:8080/api/map/download-track?track_id=${selectedTrackID}`,
      { method: "GET", credentials: "include" },
    );

    if (!response.ok) {
      console.error("Server response:", response);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const fileLocation = data.file_location;

    // Make another request to download the actual file content
    const fileResponse = await fetch(fileLocation);

    if (!fileResponse.ok) {
      console.error("File response:", fileResponse);
      throw new Error(`HTTP error! status: ${fileResponse.status}`);
    }

    const blob = await fileResponse.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = fileLocation.split("/").pop();

    document.body.appendChild(a);
    a.click();

    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ height: "100vh", width: "100%" }}>
      <input
        type="file"
        style={{ display: "none" }}
        ref={fileInputRef}
        onChange={(event) => handleFileUpload(event.target.files[0])}
      />
      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={() => setOpenSnackbar(false)}
        message="File uploaded successfully. Refresh to see changes."
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      />
      <Snackbar
        open={openLimitSnackbar}
        autoHideDuration={6000}
        onClose={() => setOpenLimitSnackbar(false)}
        message="You have reached your track storage limit. Please upgrade or remove some tracks."
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      />
      <Snackbar
        open={openErrorSnackbar}
        autoHideDuration={6000}
        onClose={() => setOpenErrorSnackbar(false)}
        message="Error uploading file. Please ensure you uploaded a valid GPX file."
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      />
      <ResponsiveAppBar />

      <SwipeableDrawer
        style={{ cursor: "context-menu" }}
        anchor="left"
        open={open}
        onClose={toggleDrawer(false)}
        onOpen={toggleDrawer(true)}
        sx={{
          position: "fixed",
          top: "64px", // Adjust this value to match your top navigation bar height
          height: "calc(100% - 64px)", // Adjust this value to match your top navigation bar height
          width: { sm: 240 },
          flexShrink: { sm: 0 },
          "& .MuiDrawer-paper": {
            top: "64px", // Adjust this value to match your top navigation bar height
            height: "calc(100% - 64px)", // Adjust this value to match your top navigation bar height
            width: { sm: 240 },
          },
        }}
      >
        {drawer}

        <Menu
          open={contextMenu !== null}
          onClose={handleContextClose}
          anchorReference="anchorPosition"
          anchorPosition={
            contextMenu !== null
              ? { top: contextMenu.mouseY, left: contextMenu.mouseX }
              : undefined
          }
        >
          <MenuItem onClick={handleDisplayOnTop}>Display On Top</MenuItem>
          <MenuItem onClick={handleRenameTrack}>Rename Track</MenuItem>
          <MenuItem onClick={handleDownloadTrack}>Download Track File</MenuItem>
          <MenuItem onClick={handleAreYouSure}>Delete Track</MenuItem>
        </Menu>
      </SwipeableDrawer>

      <SwipeableDrawer
        anchor="right"
        open={openFriendsDrawer}
        onClose={toggleFriendsDrawer(false)}
        onOpen={toggleFriendsDrawer(true)}
        sx={{
          position: "fixed",
          top: "64px", // Adjust this value to match your top navigation bar height
          height: "calc(100% - 64px)", // Adjust this value to match your top navigation bar height
          width: { sm: 240 },
          flexShrink: { sm: 0 },
          "& .MuiDrawer-paper": {
            top: "64px", // Adjust this value to match your top navigation bar height
            height: "calc(100% - 64px)", // Adjust this value to match your top navigation bar height
            width: { sm: 240 },
          },
        }}
      >
        {friendsDrawer}
      </SwipeableDrawer>

      <SwipeableDrawer
        anchor="right"
        open={openGroupsDrawer}
        onClose={toggleGroupsDrawer(false)}
        onOpen={toggleGroupsDrawer(true)}
        sx={{
          position: "fixed",
          top: "64px", // Adjust this value to match your top navigation bar height
          height: "calc(100% - 64px)", // Adjust this value to match your top navigation bar height
          width: { sm: 240 },
          flexShrink: { sm: 0 },
          "& .MuiDrawer-paper": {
            top: "64px", // Adjust this value to match your top navigation bar height
            height: "calc(100% - 64px)", // Adjust this value to match your top navigation bar height
            width: { sm: 240 },
          },
        }}
      >
        {groupsDrawer}
      </SwipeableDrawer>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"No Tracks Found"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            You need to upload at least one track to view the map!
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => fileInputRef.current.click()} color="primary">
            Upload
          </Button>
        </DialogActions>
      </Dialog>

      <SpeedDial
        ariaLabel="SpeedDial"
        sx={{ position: "fixed", bottom: 16, left: 16 }}
        icon={<SpeedDialIcon />}
        onClose={handleClose}
        onClick={handleOpen}
        open={speedDialOpen}
      >
        {speedDialActions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={() => handleAction(action.name)}
          />
        ))}
      </SpeedDial>

      <SpeedDial
        ariaLabel="FriendsSpeedDial"
        sx={{ position: "fixed", bottom: 16, right: 16 }}
        icon={<SpeedDialIcon />}
        onClose={handleCloseFriends}
        onClick={handleOpenFriends}
        open={friendsSpeedDialOpen}
      >
        {friendsSpeedDialActions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={() => handleAction(action.name)}
          />
        ))}
      </SpeedDial>

      <Dialog
        open={openStats}
        onClose={handleStatsClose}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Track Statistics</DialogTitle>
        <DialogContent>
          {console.log("Altitudes:", altitudes)}
          {console.log("Distance:", distance)}
          {console.log("Duration:", duration)}
          {console.log("Day:", day)}
          <p>TrackPoint Altitudes: </p>
          <Box sx={{ width: 800, height: 500, mb: 0 }}>
            <LineChart
              xAxis={[
                { data: altitudes.map((_, index) => index), show: false },
              ]}
              series={[
                {
                  data: altitudes,
                  type: "line",
                  showMark: false,
                  smooth: true,
                },
              ]}
              width={800}
              height={500}
            />
          </Box>
          <p>Total Distance: {distance.distance}</p>
          <p>Journey Duration: {duration.duration}</p>
          <p>Day Recorded: {day.day}</p>
        </DialogContent>
      </Dialog>

      <Dialog
        open={areYousure}
        onClose={() => setAreYouSure(false)}
        aria-labelledby="form-dialog-title"
      >
        <DialogTitle id="form-dialog-title">Are you sure?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this track? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAreYouSure(false)} color="primary">
            Cancel
          </Button>
          <Button
            onClick={async () => {
              console.log("Deleting track...");
              console.log("Deleting track:", selectedTrackID);
              // Delete the track by sending a POST request to the server endpoint
              const trackData = {
                user_id: selectedUserID,
                track_id: selectedTrackID,
              };
              try {
                const response = await fetch(
                  `http://${window.location.hostname}:8080/api/map/delete-track`,
                  {
                    method: "POST",
                    credentials: "include",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify(trackData),
                  },
                );

                if (!response.ok) {
                  throw new Error(`HTTP error! status: ${response.status}`);
                }

                console.log("Track deleted successfully");
                // Refresh the page
                window.location.reload();
              } catch (error) {
                console.log("Failed to delete track:", error);
              }
            }}
            color="primary"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openRename}
        onClose={handleRenameClose}
        aria-labelledby="form-dialog-title"
      >
        <DialogTitle id="form-dialog-title">Rename Track</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Please enter the new name for the track:
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            id="name"
            label="New Name"
            type="text"
            fullWidth
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleRenameClose} color="primary">
            Cancel
          </Button>
          <Button
            onClick={async () => {
              console.log("Renaming track...");
              console.log("Renaming track:", selectedTrackID);
              // Rename the track by sending a POST request to the server endpoint
              const trackData = {
                user_id: selectedUserID,
                track_id: selectedTrackID,
                new_name: newName,
              };
              try {
                const response = await fetch(
                  `http://${window.location.hostname}:8080/api/map/rename-track`,
                  {
                    method: "POST",
                    credentials: "include",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify(trackData),
                  },
                );

                if (!response.ok) {
                  throw new Error(`HTTP error! status: ${response.status}`);
                }

                console.log("Track renamed successfully");
                // Refresh the page
                window.location.reload();
              } catch (error) {
                console.log("Failed to rename track:", error);
              }
            }}
            color="primary"
          >
            Rename
          </Button>
        </DialogActions>
      </Dialog>

      {loading && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
          }}
        >
          <CircularProgress />
        </Box>
      )}
      <Box
        component="iframe"
        src={`http://${window.location.hostname}:8080/api/map/`}
        title="map"
        sx={{
          border: "none",
          position: "absolute",
          width: "100%",
          height: "100%",
          opacity: loading ? 0 : 1,
        }}
        onLoad={() => setLoading(false)}
      />
    </Box>
  );
}
