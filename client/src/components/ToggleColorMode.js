import * as React from "react";
import {
  ThemeProvider,
  createTheme,
  responsiveFontSizes,
} from "@mui/material/styles";

export const ColorModeContext = React.createContext({
  toggleColorMode: () => {},
});

export default function ToggleColorMode({ children }) {
  // Retrieves the theme mode from localStorage
  const [mode, setMode] = React.useState(
    () => localStorage.getItem("themeMode") || "light",
  );

  // Saves the theme mode to localStorage
  React.useEffect(() => {
    localStorage.setItem("themeMode", mode);
  }, [mode]);

  // Toggles the theme mode
  const colorMode = React.useMemo(
    () => ({
      toggleColorMode: () => {
        setMode((prevMode) => (prevMode === "light" ? "dark" : "light"));
      },
    }),
    [],
  );

  // Creates the theme
  const theme = React.useMemo(
    () =>
      responsiveFontSizes(
        createTheme({
          palette: {
            mode,
            primary: {
              main: "#2E7D32",
            },
            secondary: {
              main: "#C62828",
            },
            background: {
              default: mode === "light" ? "#FFFCF0" : "#100F0F",
            },
          },
          typography: {
            fontFamily: "Inter, sans-serif",
          },
        }),
      ),
    [mode],
  );

  // Provides the color mode and theme to the components
  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ColorModeContext.Provider>
  );
}
