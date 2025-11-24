// src/pages/DashboardPage.jsx
import { useEffect, useState, useMemo } from "react";
import {
  Box,
  Typography,
  Grid,
  Paper,
  Stack,
  Button,
  CircularProgress,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { ResponsiveBar } from "@nivo/bar";
import { ResponsivePie } from "@nivo/pie";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalAnimales: 0,
    animalesPorEstado: {},
    adopcionesPorEstado: {},
    totalAdopcionesCompletadas: 0,
    voluntariosActivos: 0,
    itemsBajoStock: 0,
  });

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setLoading(true);
        const [animRes, adopRes, volRes, invRes] = await Promise.all([
          api.get("/api/animales"),
          api.get("/api/adopciones"),
          api.get("/api/voluntarios"),
          api.get("/api/inventario"),
        ]);

        const animales = animRes.data ?? [];
        const adopciones = adopRes.data ?? [];
        const voluntarios = volRes.data ?? [];
        const inventario = invRes.data ?? [];

        // Animales por estado
        const animalesPorEstado = animales.reduce((acc, a) => {
          const est = a.estado || "SIN_ESTADO";
          acc[est] = (acc[est] || 0) + 1;
          return acc;
        }, {});

        // Adopciones por estado
        const adopcionesPorEstado = adopciones.reduce((acc, ad) => {
          const est = ad.estado || "SIN_ESTADO";
          acc[est] = (acc[est] || 0) + 1;
          return acc;
        }, {});

        const totalAdopcionesCompletadas =
          adopcionesPorEstado["COMPLETADA"] || 0;

        // Items bajo stock
        const itemsBajoStock = inventario.filter(
          (it) =>
            Number(it.stock_actual) <= Number(it.stock_minimo)
        ).length;

        setStats({
          totalAnimales: animales.length,
          animalesPorEstado,
          adopcionesPorEstado,
          totalAdopcionesCompletadas,
          voluntariosActivos: voluntarios.length,
          itemsBajoStock,
        });
      } catch (error) {
        console.error("Error cargando datos del dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, []);

  // Datos para Nivo Bar (animales por estado)
  const barAnimalesData = useMemo(
    () =>
      Object.entries(stats.animalesPorEstado).map(([estado, cantidad]) => ({
        estado,
        cantidad,
      })),
    [stats.animalesPorEstado]
  );

  // Datos para Nivo Pie (adopciones por estado)
  const pieAdopcionesData = useMemo(
    () =>
      Object.entries(stats.adopcionesPorEstado).map(([estado, value]) => ({
        id: estado,
        label: estado,
        value,
      })),
    [stats.adopcionesPorEstado]
  );

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Panel general del albergue
      </Typography>

      <Typography variant="body1" color="text.secondary" mb={3}>
        Aquí puedes ver un resumen rápido del estado del albergue y acceder a
        las secciones principales de gestión.
      </Typography>

      {loading && (
        <Box mb={3}>
          <Stack direction="row" spacing={1} alignItems="center">
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              Cargando datos en tiempo real...
            </Typography>
          </Stack>
        </Box>
      )}

      {/* Tarjetas de resumen */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Animales en el sistema
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              {stats.totalAnimales}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Conteo total de animales registrados
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Adopciones completadas
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              {stats.totalAdopcionesCompletadas}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Adopciones con estado COMPLETADA
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Voluntarios activos
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              {stats.voluntariosActivos}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Registrados en el sistema
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Ítems bajo stock
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              {stats.itemsBajoStock}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Stock actual ≤ stock mínimo
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Gráficas Nivo */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2, height: 320 }}>
            <Typography variant="h6" gutterBottom>
              Animales por estado
            </Typography>
            <Box sx={{ height: 260 }}>
              {barAnimalesData.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No hay datos suficientes para mostrar el gráfico.
                </Typography>
              ) : (
                <ResponsiveBar
                  data={barAnimalesData}
                  keys={["cantidad"]}
                  indexBy="estado"
                  margin={{ top: 30, right: 30, bottom: 60, left: 60 }}
                  padding={0.3}
                  axisBottom={{
                    tickRotation: -30,
                    legend: "Estado",
                    legendPosition: "middle",
                    legendOffset: 40,
                  }}
                  axisLeft={{
                    legend: "Cantidad",
                    legendPosition: "middle",
                    legendOffset: -50,
                  }}
                  valueFormat=">-.0f"
                  enableLabel={false}
                  theme={{
                    text: { fontSize: 11 },
                  }}
                />
              )}
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2, height: 320 }}>
            <Typography variant="h6" gutterBottom>
              Adopciones por estado
            </Typography>
            <Box sx={{ height: 260 }}>
              {pieAdopcionesData.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No hay datos suficientes para mostrar el gráfico.
                </Typography>
              ) : (
                <ResponsivePie
                  data={pieAdopcionesData}
                  margin={{ top: 30, right: 30, bottom: 40, left: 30 }}
                  innerRadius={0.5}
                  padAngle={1}
                  cornerRadius={4}
                  activeOuterRadiusOffset={8}
                  legends={[
                    {
                      anchor: "bottom",
                      direction: "row",
                      justify: false,
                      translateY: 20,
                      itemWidth: 100,
                      itemHeight: 18,
                      itemsSpacing: 4,
                      symbolSize: 14,
                    },
                  ]}
                  theme={{
                    text: { fontSize: 11 },
                  }}
                />
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Atajos rápidos + resumen textual (puedes conservar lo que ya tenías si quieres) */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper elevation={1} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Atajos rápidos
            </Typography>
            <Stack direction="row" spacing={2} flexWrap="wrap">
              <Button
                variant="contained"
                onClick={() => navigate("/animales")}
              >
                Gestionar animales
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/adopciones")}
              >
                Ver adopciones
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/inventario")}
              >
                Inventario
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/personas")}
              >
                Personas / adoptantes
              </Button>
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={1} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Resumen del sistema
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Este sistema permite gestionar:
            </Typography>
            <ul>
              <li>Registro y seguimiento de animales (ingreso, estado).</li>
              <li>Control de adopciones y seguimientos posteriores.</li>
              <li>Gestión de personas: adoptantes, voluntarios, donantes.</li>
              <li>Inventario de alimentos, medicinas e insumos.</li>
            </ul>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
