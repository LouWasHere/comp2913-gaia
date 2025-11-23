import * as React from "react";
import Navbar from "./Navbar";
import { useNavigate } from "react-router-dom";
import { Box, Container, Grid, Typography, Paper, Button } from "@mui/material";

export default function FAQs() {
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
          Frequently Asked Questions
        </Typography>

        <div style={{ marginTop: "40px" }}>
          <Typography variant="h4" component="h4">
            Is my data secure?
          </Typography>
          <Typography variant="body1" component="body1">
            Of course it is mate!
          </Typography>
        </div>

        <div style={{ marginTop: "40px" }}>
          <Typography variant="h4" component="h4">
            Why should I use Gaia?
          </Typography>
          <Typography variant="body1" component="body1">
            Gaia can help you keep track of your trips!
          </Typography>
        </div>

        <div style={{ marginTop: "40px" }}>
          <Typography variant="h4" component="h4">
            What's the difference between the three tiers?
          </Typography>
          <Typography variant="body1" component="body1">
            The Free tier is free, the Pro tier is $15/month, and the Enterprise
            tier will give you super powers.
          </Typography>
        </div>
      </Box>
    </Container>
  );
}
