// Create a context and provider to manage the authentication state of the user.
// The AuthContext provides the isLoggedIn state and the setIsLoggedIn function to update the state.
// The AuthProvider component initializes the isLoggedIn state using the value from localStorage (Cookies).

import React, { useEffect } from "react";

export const AuthContext = React.createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(
    () => JSON.parse(localStorage.getItem("isLoggedIn")) || false,
  );

  useEffect(() => {
    localStorage.setItem("isLoggedIn", JSON.stringify(isLoggedIn));
  }, [isLoggedIn]);

  return (
    <AuthContext.Provider value={{ isLoggedIn, setIsLoggedIn }}>
      {children}
    </AuthContext.Provider>
  );
};
