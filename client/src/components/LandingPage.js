import React from "react";
import { Typography, Container, Box, Grid, Button, Paper } from "@mui/material";
import ResponsiveAppBar from "./Navbar";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <Box sx={{ marginBottom: 3 }}>
      <ResponsiveAppBar />
      <Box
        sx={{
          marginTop: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      ></Box>
      <Container sx={{}}>
        <Grid container spacing={4} justifyContent="center">
          <Grid item xs={12} md={6}>
            <Paper
              sx={{
                p: 4,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 5,
              }}
            >
              <Typography variant="h3" gutterBottom>
                Welcome to Gaia
              </Typography>
              <Typography variant="body1" gutterBottom>
                Gaia is a platform dedicated to promoting outdoor activities and
                connecting nature enthusiasts. Explore, share, and contribute to
                our community!
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper
              sx={{
                p: 4,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 5,
              }}
            >
              <img
                src={process.env.PUBLIC_URL + "/assets/Hikers.jpg"}
                alt="Hikers"
                style={{ width: "100%", height: "auto" }}
              />
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper
              sx={{
                p: 4,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 5,
              }}
            >
              <Typography variant="h4" gutterBottom>
                Join Our Community
              </Typography>
              <Typography variant="body1" gutterBottom>
                Share your experiences, join events, and meet like-minded
                individuals.
              </Typography>
              <Button
                variant="contained"
                color="primary"
                component={Link}
                to="/register"
                sx={{ mt: 3 }}
              >
                Sign up
              </Button>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper
              sx={{
                p: 4,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 5,
              }}
            >
              <Typography variant="h4" gutterBottom>
                More Information
              </Typography>
              <Typography variant="body1" gutterBottom>
                Here you can find our FAQs that contain our most commonly asked
                questions about the platform.
              </Typography>
              <Button
                variant="contained"
                color="primary"
                component={Link}
                to="/faqs"
                sx={{ mt: 3 }}
              >
                Learn More
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
