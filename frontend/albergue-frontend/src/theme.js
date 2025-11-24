import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#4d5386ff", // puedes cambiar a colores del albergue
    },
    secondary: {
      main: "#7ab0bcff",
    },
    background: {
      default: "#b9d5e4ff",
    },
  },
  shape: {
    borderRadius: 10,
  },
});

export default theme;
