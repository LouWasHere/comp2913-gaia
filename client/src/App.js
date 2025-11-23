import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import CssBaseline from "@mui/material/CssBaseline";
import ToggleColorMode from "./components/ToggleColorMode";

import LandingPage from "./components/LandingPage";
import Login from "./components/LogIn";
import Register from "./components/Register";
import Friends from "./components/Friends";
import Pricing from "./components/Pricing";
import Map from "./components/Map";
import { AuthProvider } from "./components/AuthProvider";
import FAQs from "./components/FAQs";
import Blog from "./components/Blog";
import Profile from "./components/Profile";
import Dashboard from "./components/Dashboard";
import Groups from "./components/Groups";

function App() {
  return (
    <ToggleColorMode>
      {" "}
      {/* Provides the color mode context */}
      <AuthProvider>
        {" "}
        {/* Provides the authenticat ion context */}
        <CssBaseline /> {/* Applies the global CSS reset */}
        <Router>
          <Routes>
            {/* Routes for the application */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/friends" element={<Friends />} />
            <Route path="/map" element={<Map />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/faqs" element={<FAQs />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/groups" element={<Groups />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ToggleColorMode>
  );
}

export default App;
