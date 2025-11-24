// src/pages/AdopcionesPage.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Button,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import api from "../api/client";

const estados = ["COMPLETADA", "PENDIENTE", "CANCELADA"];

const initialForm = {
  id_animal: "",
  id_persona: "",
  fecha_adopcion: "",
  cuota_bs: "",
  estado: "COMPLETADA",
};

export default function AdopcionesPage() {
  // Listas
  const [adopciones, setAdopciones] = useState([]);
  const [animales, setAnimales] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(false);

  // Formulario
  const [formValues, setFormValues] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  // ================== CARGA INICIAL ==================
  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [resAdop, resAnim, resPers] = await Promise.all([
        api.get("/api/adopciones"),
        api.get("/api/animales"),
        api.get("/api/personas"),
      ]);
      setAdopciones(resAdop.data);
      setAnimales(resAnim.data);
      setPersonas(resPers.data);
    } catch (error) {
      console.error("Error cargando datos de adopciones:", error);
      alert("Error cargando adopciones/animales/personas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // ================== MANEJO FORMULARIO ==================
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const limpiarFormulario = () => {
    setFormValues(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formValues.id_animal || !formValues.id_persona) {
      alert("El animal y el adoptante son obligatorios");
      return;
    }

    const payload = {
      id_animal: Number(formValues.id_animal),
      id_persona: Number(formValues.id_persona),
      fecha_adopcion:
        formValues.fecha_adopcion === "" ? null : formValues.fecha_adopcion,
      cuota_bs:
        formValues.cuota_bs === "" ? 0 : Number(formValues.cuota_bs),
      estado: formValues.estado,
    };

    try {
      if (editingId) {
        await api.put(`/api/adopciones/${editingId}`, payload);
      } else {
        await api.post("/api/adopciones", payload);
      }
      limpiarFormulario();
      await cargarDatos();
    } catch (error) {
      console.error("Error al guardar adopción:", error);
      const msg =
        error.response?.data?.detail || "No se pudo guardar la adopción";
      alert(msg);
    }
  };

  const handleEdit = (ad) => {
    setEditingId(ad.id_adopcion);
    setFormValues({
      id_animal: ad.id_animal?.toString() ?? "",
      id_persona: ad.id_persona?.toString() ?? "",
      fecha_adopcion: ad.fecha_adopcion ?? "",
      cuota_bs: ad.cuota_bs ?? "",
      estado: ad.estado ?? "COMPLETADA",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar esta adopción?")) return;
    try {
      await api.delete(`/api/adopciones/${id}`);
      await cargarDatos();
    } catch (error) {
      console.error("Error al eliminar adopción:", error);
      const msg =
        error.response?.data?.detail || "No se pudo eliminar la adopción";
      alert(msg);
    }
  };

  // ================== RENDER ==================
  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        Gestión de Adopciones
      </Typography>

      {/* Formulario */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          mb={2}
        >
          <Typography variant="h6">
            {editingId ? "Editar adopción" : "Registrar adopción"}
          </Typography>
          {editingId && (
            <Button variant="outlined" onClick={limpiarFormulario}>
              Cancelar edición
            </Button>
          )}
        </Stack>

        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            {/* ANIMAL */}
            <FormControl fullWidth>
              <InputLabel id="animal-label">Animal</InputLabel>
              <Select
                labelId="animal-label"
                label="Animal"
                name="id_animal"
                value={formValues.id_animal}
                onChange={handleChange}
              >
                {animales.map((a) => (
                  <MenuItem key={a.id_animal} value={a.id_animal}>
                    {a.id_animal} - {a.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* PERSONA */}
            <FormControl fullWidth>
              <InputLabel id="persona-label">Adoptante</InputLabel>
              <Select
                labelId="persona-label"
                label="Adoptante"
                name="id_persona"
                value={formValues.id_persona}
                onChange={handleChange}
              >
                {personas.map((p) => (
                  <MenuItem key={p.id_persona} value={p.id_persona}>
                    {p.id_persona} - {p.nombres} {p.apellidos}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* FECHA */}
            <TextField
              type="date"
              label="Fecha de adopción"
              name="fecha_adopcion"
              InputLabelProps={{ shrink: true }}
              value={formValues.fecha_adopcion || ""}
              onChange={handleChange}
              fullWidth
            />

            {/* CUOTA */}
            <TextField
              label="Cuota (Bs.)"
              name="cuota_bs"
              type="number"
              inputProps={{ min: 0 }}
              value={formValues.cuota_bs}
              onChange={handleChange}
              fullWidth
            />

            {/* ESTADO */}
            <FormControl fullWidth>
              <InputLabel id="estado-label">Estado</InputLabel>
              <Select
                labelId="estado-label"
                name="estado"
                label="Estado"
                value={formValues.estado}
                onChange={handleChange}
              >
                {estados.map((e) => (
                  <MenuItem key={e} value={e}>
                    {e}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              type="submit"
              variant="contained"
              size="large"
              startIcon={<Add />}
            >
              {editingId ? "Actualizar adopción" : "Registrar adopción"}
            </Button>
          </Stack>
        </form>
      </Paper>

      {/* Tabla */}
      <TableContainer component={Paper}
      sx={{
        mt: 2,
        maxHeight: "calc(100vh - 260px)",
        overflowY: "auto",
      }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>ID Animal</TableCell>
              <TableCell>ID Persona</TableCell>
              <TableCell>Fecha adopción</TableCell>
              <TableCell>Cuota (Bs.)</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {adopciones.map((ad) => (
              <TableRow key={ad.id_adopcion}>
                <TableCell>{ad.id_adopcion}</TableCell>
                <TableCell>{ad.id_animal}</TableCell>
                <TableCell>{ad.id_persona}</TableCell>
                <TableCell>{ad.fecha_adopcion}</TableCell>
                <TableCell>{ad.cuota_bs}</TableCell>
                <TableCell>{ad.estado}</TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => handleEdit(ad)}
                  >
                    <Edit fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDelete(ad.id_adopcion)}
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {adopciones.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No hay adopciones registradas
                </TableCell>
              </TableRow>
            )}
            {loading && (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Cargando...
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
