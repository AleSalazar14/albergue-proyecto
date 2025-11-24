// src/pages/HomePage.jsx
import { Box, Typography, Button, Paper, Stack } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        textAlign: "center",
        mt: 4,
        px: 2,
      }}
    >
      {/* Imagen del perrito */}
      <Paper
        elevation={3}
        sx={{
          maxWidth: 500,
          margin: "0 auto",
          p: 2,
          borderRadius: 3,
        }}
      >
        <img
          src="https://placedog.net/600/400"   // ← coloca aquí tu LINK DE PERRITO
          alt="Perrito del albergue"
          style={{
            width: "100%",
            borderRadius: "12px",
            objectFit: "cover",
          }}
        />
      </Paper>

      {/* Título */}
      <Typography variant="h3" fontWeight="bold" mt={3}>
        Bienvenido al Albergue de Mascotas
      </Typography>

      {/* Subtítulo */}
      <Typography variant="h6" color="text.secondary" mt={1}>
        Sistema de gestión de animales, adopciones e inventario
      </Typography>

      {/* Botones de navegación */}
      <Stack
        direction="row"
        spacing={2}
        justifyContent="center"
        mt={4}
        flexWrap="wrap"
      >
        <Button variant="contained" onClick={() => navigate("/dashboard")}>
          Ir al Dashboard
        </Button>
        <Button variant="outlined" onClick={() => navigate("/animales")}>
          Animales
        </Button>
        <Button variant="outlined" onClick={() => navigate("/adopciones")}>
          Adopciones
        </Button>
        <Button variant="outlined" onClick={() => navigate("/inventario")}>
          Inventario
        </Button>
      </Stack>
    </Box>
  );
}
