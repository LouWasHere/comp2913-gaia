import * as React from "react";
import Navbar from "./Navbar";
import { useNavigate } from "react-router-dom";
import { Box, Container, Grid, Typography, Paper, Button } from "@mui/material";

export default function Blog() {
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
          Blog
        </Typography>
      </Box>
    </Container>
  );
}
