import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuIcon from "@mui/icons-material/Menu";
import Container from "@mui/material/Container";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import MenuItem from "@mui/material/MenuItem";
import { useTheme } from "@mui/material/styles";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import { ColorModeContext } from "./ToggleColorMode";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./AuthProvider";

import Logo from "../assets/logo.svg";
import LogoDark from "../assets/logo_dark.svg";

const pages = ["Pricing", "FAQs"];
const pagesLoggedIn = ["Trips", "Groups"];
const settings = ["Profile", "Friends", "Logout"];

function ResponsiveAppBar() {
  const [anchorElNav, setAnchorElNav] = React.useState(null); // Anchor for the navigation menu
  const [anchorElUser, setAnchorElUser] = React.useState(null); // Anchor for the user menu
  const navigate = useNavigate();

  const { isLoggedIn, setIsLoggedIn, user } = React.useContext(AuthContext);

  const [admin, setAdmin] = React.useState(false);

  const colorMode = React.useContext(ColorModeContext);
  const theme = useTheme();

  React.useEffect(() => {
    const fetchData = async () => {
      if (!isLoggedIn) {
        return;
      }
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

          // If response was ok then show the friends table
          if (response.ok) {
            if (data.is_manager !== 1) {
            } else {
              setAdmin(true);
            }

            // Open snackbar with error if unsuccessful
          } else {
            console.log(data.error);
          }

          // Throw console error if backend json incorrect
        } catch (error) {
          console.log("Invalid JSON");
        }
      });
    };

    fetchData();
  }, [isLoggedIn, navigate, admin]);

  // Handles the opening of the navigation / account menus
  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };
  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  // Handles the closing of the navigation / account menus
  const handleCloseNavMenu = (page) => {
    if (page) {
      if (page === "Trips") {
        navigate("/Map");
      } else {
        navigate(`/${page.toLowerCase()}`);
      }
    }
    setAnchorElNav(null);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  // Handles the logout of the user
  const handleLogout = async () => {
    localStorage.removeItem("isLoggedIn");

    // Clear the session cookie
    document.cookie =
      "session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

    fetch(`http://${window.location.hostname}:8080/api/map/clear-tracks`, {
      method: "POST",
      credentials: "include",
    });

    await fetch(`http://${window.location.hostname}:8080/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    setIsLoggedIn(false);
    setAdmin(false);
    navigate("/login");
  };

  return (
    <AppBar
      position="fixed"
      sx={(theme) => ({
        bgcolor:
          theme.palette.mode === "light"
            ? "rgba(255, 252, 240, 0.4)"
            : "rgba(16, 15, 15, 0.4)",
        backdropFilter: "blur(12px)",
      })}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ height: "64px" }}>
          {/* The logo when screen is medium */}
          {/* The logo when screen is medium */}
          <Typography
            variant="h6"
            noWrap
            component="a"
            onClick={() => navigate("/")}
            sx={{
              mr: 2,
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              fontWeight: 900,
              letterSpacing: ".1rem",
              color: "text.primary",
              textDecoration: "none",
              cursor: "pointer",
            }}
          >
            <img
              src={theme.palette.mode === "dark" ? Logo : LogoDark}
              alt="Logo"
              style={{
                marginRight: "0.5rem",
                width: "25px",
              }}
            />
            Gaia
          </Typography>

          {/* The navigation menu when screen is small */}
          <Box sx={{ display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleOpenNavMenu}
              color="inherit"
            >
              <MenuIcon
                sx={{
                  color: theme.palette.mode === "dark" ? "white" : "black",
                }}
              />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorElNav}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "left",
              }}
              keepMounted
              transformOrigin={{
                vertical: "top",
                horizontal: "left",
              }}
              open={Boolean(anchorElNav)}
              onClose={() => handleCloseNavMenu()}
              sx={{
                display: { xs: "block", md: "none" },
              }}
            >
              {pages.map((page) => (
                <MenuItem key={page} onClick={() => handleCloseNavMenu(page)}>
                  <Typography textAlign="center">{page}</Typography>
                </MenuItem>
              ))}
            </Menu>
          </Box>

          {/* The Logo when screen is small */}
          <Box
            sx={{
              flexGrow: 1,
              display: { xs: "flex", md: "none" },
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={theme.palette.mode === "dark" ? Logo : LogoDark}
              alt="Logo"
              style={{
                marginRight: "0.5rem",
                width: "25px",
              }}
            />
            <Typography
              variant="h5"
              noWrap
              component="a"
              onClick={() => navigate("/")}
              sx={{
                fontWeight: 900,
                letterSpacing: ".1rem",
                color: "text.primary",
                textDecoration: "none",
                cursor: "pointer",
                marginRight: "0.5rem",
              }}
            >
              Gaia
            </Typography>
          </Box>

          {/* The navigation menu when screen is medium */}
          <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" } }}>
            {/* Dynamically renders the navigation menu from pages array */}
            {pages.map((page) => (
              <Button
                key={page}
                onClick={() => handleCloseNavMenu(page)}
                sx={{
                  my: 2,
                  color: "text.primary",
                  display: "block",
                  fontWeight: 800,
                }}
              >
                {page}
              </Button>
            ))}
            {isLoggedIn && (
              <>
                {pagesLoggedIn.map((page) => (
                  <Button
                    key={page}
                    onClick={() => handleCloseNavMenu(page)}
                    sx={{
                      my: 2,
                      color: "text.primary",
                      display: "block",
                      fontWeight: 800,
                    }}
                  >
                    {page}
                  </Button>
                ))}
              </>
            )}{" "}
          </Box>

          {/* The login / register buttons */}
          {!isLoggedIn && (
            <>
              <Button
                variant="contained"
                onClick={() => navigate("/login")}
                sx={{
                  fontSize: { xs: "0.7rem", sm: "0.8rem", md: "1rem" }, // Responsive font size
                  fontWeight: 800,
                }}
              >
                Login
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate("/register")}
                sx={{
                  ml: 1,
                  fontSize: { xs: "0.7rem", sm: "0.8rem", md: "1rem" }, // Responsive font size
                  fontWeight: 800,
                }}
              >
                Register
              </Button>
            </>
          )}
          {/* The Dashboard button */}
          {admin && (
            <Button
              variant="contained"
              onClick={() => navigate("/dashboard")}
              sx={{
                ml: 1,
                fontSize: { xs: "0.7rem", sm: "0.8rem", md: "1rem" }, // Responsive font size
                fontWeight: 800,
              }}
            >
              Dashboard
            </Button>
          )}

          {/* The color mode switcher */}
          <IconButton
            sx={{
              ml: 1,
              mr: 2,
              color: theme.palette.mode === "dark" ? "white" : "black",
            }}
            onClick={colorMode.toggleColorMode}
            color="text.primary"
            title={`Switch to ${theme.palette.mode === "dark" ? "light" : "dark"} mode`}
          >
            {theme.palette.mode === "dark" ? (
              <Brightness7Icon />
            ) : (
              <Brightness4Icon />
            )}
          </IconButton>

          {/* The user menu */}
          {isLoggedIn && (
            <>
              <Box sx={{ flexGrow: 0 }}>
                <Tooltip title="Open settings">
                  <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                    <Avatar sx={{ width: 40, height: 40, margin: "auto" }}>
                      {user && user.username[0].toUpperCase()}
                    </Avatar>
                  </IconButton>
                </Tooltip>
                <Menu
                  id="menu-appbar"
                  anchorEl={anchorElUser}
                  anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "left",
                  }}
                  keepMounted
                  transformOrigin={{
                    vertical: "top",
                    horizontal: "left",
                  }}
                  open={Boolean(anchorElUser)}
                  onClose={handleCloseUserMenu}
                  sx={{
                    display: { xs: "block" },
                  }}
                >
                  {settings.map((setting) => (
                    <MenuItem
                      key={setting}
                      onClick={() => {
                        if (setting === "Logout") {
                          handleLogout();
                        } else if (setting === "Add friends") {
                          navigate("/friends/add");
                        } else {
                          handleCloseUserMenu();
                          navigate(`/${setting.toLowerCase()}`);
                        }
                      }}
                    >
                      <Typography textAlign="center">{setting}</Typography>
                    </MenuItem>
                  ))}
                </Menu>
              </Box>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
export default ResponsiveAppBar;
