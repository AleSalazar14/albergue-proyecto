// src/pages/EspeciesPage.jsx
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
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import api from "../api/client";

export default function EspeciesPage() {
  const [especies, setEspecies] = useState([]);
  const [nombre, setNombre] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const cargarEspecies = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/especies");
      setEspecies(res.data);
    } catch (error) {
      console.error("Error al cargar especies:", error);
      alert("Error al cargar especies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarEspecies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) {
      alert("El nombre es obligatorio");
      return;
    }

    try {
      if (editingId) {
        // UPDATE
        await api.put(`/api/especies/${editingId}`, { nombre });
      } else {
        // CREATE
        await api.post("/api/especies", { nombre });
      }

      setNombre("");
      setEditingId(null);
      cargarEspecies();
    } catch (error) {
      console.error("Error al guardar especie:", error);
      const msg =
        error.response?.data?.detail || "Ocurrió un error al guardar la especie";
      alert(msg);
    }
  };

  const handleEdit = (esp) => {
    setNombre(esp.nombre);
    setEditingId(esp.id_especie ?? esp.id); // según cómo responda tu API
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar esta especie?")) return;

    try {
      await api.delete(`/api/especies/${id}`);
      cargarEspecies();
    } catch (error) {
      console.error("Error al eliminar especie:", error);
      const msg =
        error.response?.data?.detail ||
        "No se pudo eliminar la especie (puede tener razas asociadas)";
      alert(msg);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setNombre("");
  };

  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        Gestión de Especies
      </Typography>

      {/* Formulario */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <form onSubmit={handleSubmit}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Nombre de la especie"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              fullWidth
            />
            <Stack direction="row" spacing={1}>
              <Button type="submit" variant="contained">
                {editingId ? "Actualizar" : "Agregar"}
              </Button>
              {editingId && (
                <Button variant="outlined" color="inherit" onClick={handleCancelEdit}>
                  Cancelar
                </Button>
              )}
            </Stack>
          </Stack>
        </form>
      </Paper>

      {/* Tabla */}
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell width="10%">ID</TableCell>
              <TableCell>Nombre</TableCell>
              <TableCell align="right" width="15%">
                Acciones
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {especies.map((esp) => (
              <TableRow key={esp.id_especie ?? esp.id}>
                <TableCell>{esp.id_especie ?? esp.id}</TableCell>
                <TableCell>{esp.nombre}</TableCell>
                <TableCell align="right">
                  <IconButton
                    color="primary"
                    size="small"
                    onClick={() => handleEdit(esp)}
                  >
                    <Edit fontSize="small" />
                  </IconButton>
                  <IconButton
                    color="error"
                    size="small"
                    onClick={() =>
                      handleDelete(esp.id_especie ?? esp.id)
                    }
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {especies.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={3} align="center">
                  No hay especies registradas
                </TableCell>
              </TableRow>
            )}
            {loading && (
              <TableRow>
                <TableCell colSpan={3} align="center">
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
