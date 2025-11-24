// src/layout/MainLayout.jsx
import { useState } from "react";
import { Box, CssBaseline } from "@mui/material";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const drawerWidth = 260;

const navItems = [
  { label: "Inicio", path: "/" },
  { label: "Dashboard", path: "/dashboard" },
  { label: "Personas", path: "/personas" },
  { label: "Animales", path: "/animales" },
  { label: "Adopciones", path: "/adopciones" },
  { label: "Inventario", path: "/inventario" },
  { label: "Reportes", path: "/reportes" },
];


export default function MainLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleToggleSidebar = () => {
    setMobileOpen((prev) => !prev);
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />

      {/* NAVBAR SUPERIOR */}
      <Navbar onMenuClick={handleToggleSidebar} />

      {/* SIDEBAR LATERAL */}
      <Sidebar
        drawerWidth={drawerWidth}
        mobileOpen={mobileOpen}
        onClose={handleToggleSidebar}
        navItems={navItems}
      />

      {/* CONTENIDO PRINCIPAL */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          mt: 8, // deja espacio para el AppBar
          p: 3,
          bgcolor: "#f5f5f5",
          minHeight: "100vh",
          // deja espacio solo en pantallas medianas/grandes (por el drawer permanente)
          ml: { xs: 0, md: `${drawerWidth}px` },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
