import { Outlet, Link } from "react-router-dom";
import { Box, Drawer, List, ListItem, ListItemText, AppBar, Toolbar, Typography } from "@mui/material";

const drawerWidth = 240;

export default function Layout() {
  return (
    <Box sx={{ display: "flex" }}>
      {/* SIDEBAR */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: "border-box",
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: "auto" }}>
          <List>
            <ListItem button component={Link} to="/">
              <ListItemText primary="Dashboard" />
            </ListItem>
            <ListItem button component={Link} to="/personas">
              <ListItemText primary="Personas" />
            </ListItem>
            <ListItem button component={Link} to="/animales">
              <ListItemText primary="Animales" />
            </ListItem>
          </List>
        </Box>
      </Drawer>

      {/* NAVBAR */}
      <Box component="main" sx={{ flexGrow: 1 }}>
        <AppBar
          position="fixed"
          sx={{ marginLeft: drawerWidth, width: `calc(100% - ${drawerWidth}px)` }}
        >
          <Toolbar>
            <Typography variant="h6" noWrap>
              Albergue Mascotas
            </Typography>
          </Toolbar>
        </AppBar>

        <Toolbar />

        {/* Aquí se cargan las páginas */}
        <Box sx={{ p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
