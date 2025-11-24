// src/pages/ReportesPage.jsx
import { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
  Button,
  CircularProgress,
} from "@mui/material";
import api from "../api/client";
// ⛔ QUITA esto:
// import { jsPDF } from "jspdf";
// import "jspdf-autotable";

// ✅ USA esto:
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { getAnimales } from "../api/animalesApi";

export default function ReportesPage() {
  const [loading, setLoading] = useState(false);

  // ============ REPORTE 1: Animales por estado ============
  const handleReporteAnimalesPorEstado = async () => {
    try {
      setLoading(true);

      // 👇 Usamos la API que ya funciona en la otra página
      const animales = (await getAnimales()) ?? [];

      // Agrupamos por estado
      const conteo = animales.reduce((acc, a) => {
        const est = a.estado || "SIN_ESTADO";
        acc[est] = (acc[est] || 0) + 1;
        return acc;
      }, {});

      const rows = Object.entries(conteo).map(([estado, cantidad]) => [
        estado,
        cantidad,
      ]);

      const doc = new jsPDF();
      doc.setFontSize(14);
      doc.text("Reporte: Animales por estado", 14, 18);
      doc.setFontSize(10);
      doc.text(
        `Fecha de generación: ${new Date().toLocaleString()}`,
        14,
        24
      );

      autoTable(doc, {
        startY: 30,
        head: [["Estado", "Cantidad"]],
        body: rows,
      });

      doc.save("reporte_animales_por_estado.pdf");
    } catch (error) {
      console.error("Error generando reporte de animales:", error);
      alert("No se pudo generar el reporte de animales");
    } finally {
      setLoading(false);
    }
  };

  // ============ REPORTE 2: Inventario bajo stock ============
  const handleReporteInventarioBajoStock = async () => {
    try {
      setLoading(true);

      const invRes = await api.get("/api/inventario");
      const inventario = invRes.data ?? [];



      const itemsCriticos = inventario.filter(
        (it) => Number(it.stock_actual) <= Number(it.stock_minimo)
      );

      const rows = itemsCriticos.map((it) => [
        it.id_item,
        it.nombre,
        it.categoria,
        it.unidad,
        String(it.stock_actual),
        String(it.stock_minimo),
      ]);

      const doc = new jsPDF();
      doc.setFontSize(14);
      doc.text("Reporte: Ítems de inventario bajo stock", 14, 18);
      doc.setFontSize(10);
      doc.text(
        `Fecha de generación: ${new Date().toLocaleString()}`,
        14,
        24
      );

      autoTable(doc, {
        startY: 30,
        head: [
          [
            "ID",
            "Nombre",
            "Categoría",
            "Unidad",
            "Stock actual",
            "Stock mínimo",
          ],
        ],
        body: rows,
      });

      doc.save("reporte_inventario_bajo_stock.pdf");
    } catch (error) {
      console.error("Error generando reporte de inventario:", error);
      alert("No se pudo generar el reporte de inventario");
    } finally {
      setLoading(false);
    }
  };


  // ============ REPORTE 3 (ejemplo): Adopciones completas ============
  const handleReporteAdopcionesCompletadas = async () => {
    try {
      setLoading(true);

      const res = await api.get("/api/adopciones");
      const adopciones = res.data ?? [];

      const completadas = adopciones.filter(
        (ad) => ad.estado === "COMPLETADA"
      );

      const rows = completadas.map((ad) => [
        ad.id_adopcion,
        ad.id_animal,
        ad.id_persona,
        ad.fecha_adopcion,
        ad.cuota_bs,
      ]);

      const doc = new jsPDF();
      doc.setFontSize(14);
      doc.text("Reporte: Adopciones COMPLETADAS", 14, 18);
      doc.setFontSize(10);
      doc.text(
        `Fecha de generación: ${new Date().toLocaleString()}`,
        14,
        24
      );

      dautoTable(doc, {
        startY: 30,
        head: [
          ["ID adopción", "ID animal", "ID persona", "Fecha", "Cuota (Bs.)"],
        ],
        body: rows,
      });

      doc.save("reporte_adopciones_completadas.pdf");
    } catch (error) {
      console.error("Error generando reporte de adopciones:", error);
      alert("No se pudo generar el reporte de adopciones");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Reportes del sistema
      </Typography>
      <Typography variant="body1" color="text.secondary" mb={3}>
        Desde aquí puedes generar reportes en PDF utilizando los datos actuales
        del albergue.
      </Typography>

      {loading && (
        <Stack direction="row" spacing={1} alignItems="center" mb={2}>
          <CircularProgress size={20} />
          <Typography variant="body2" color="text.secondary">
            Generando reporte...
          </Typography>
        </Stack>
      )}

      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Reportes disponibles</Typography>

          <Button
            variant="contained"
            onClick={handleReporteAnimalesPorEstado}
          >
            PDF: Animales por estado
          </Button>

          <Button
            variant="contained"
            color="secondary"
            onClick={handleReporteInventarioBajoStock}
          >
            PDF: Inventario bajo stock
          </Button>

          <Button
            variant="outlined"
            onClick={handleReporteAdopcionesCompletadas}
          >
            PDF: Adopciones completadas
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
