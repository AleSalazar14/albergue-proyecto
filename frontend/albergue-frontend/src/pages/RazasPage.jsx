// src/pages/RazasPage.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Button,
  IconButton,
  MenuItem,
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

export default function RazasPage() {
  const [razas, setRazas] = useState([]);
  const [especies, setEspecies] = useState([]);

  const [idEspecie, setIdEspecie] = useState("");
  const [nombre, setNombre] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const cargarEspecies = async () => {
    try {
      const res = await api.get("/api/especies");
      setEspecies(res.data);
    } catch (error) {
      console.error("Error al cargar especies:", error);
      alert("Error al cargar especies");
    }
  };

  const cargarRazas = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/razas");
      setRazas(res.data);
    } catch (error) {
      console.error("Error al cargar razas:", error);
      alert("Error al cargar razas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarEspecies();
    cargarRazas();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!idEspecie) {
      alert("Debe seleccionar una especie");
      return;
    }
    if (!nombre.trim()) {
      alert("El nombre de la raza es obligatorio");
      return;
    }

    const payload = {
      id_especie: Number(idEspecie),
      nombre,
    };

    try{
      if (editingId) {
        await api.put(`/api/razas/${editingId}`, payload);
      } else {
        await api.post("/api/razas", payload);
      }

      setIdEspecie("");
      setNombre("");
      setEditingId(null);
      cargarRazas();
    } catch (error) {
      console.error("Error al guardar raza:", error);
      const msg =
        error.response?.data?.detail || "Ocurrió un error al guardar la raza";
      alert(msg);
    }
  };

  const handleEdit = (raza) => {
    setEditingId(raza.id_raza ?? raza.id);
    setNombre(raza.nombre);
    setIdEspecie(raza.id_especie?.toString() ?? "");
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar esta raza?")) return;
    try {
      await api.delete(`/api/razas/${id}`);
      cargarRazas();
    } catch (error) {
      console.error("Error al eliminar raza:", error);
      const msg =
        error.response?.data?.detail ||
        "No se pudo eliminar la raza (puede estar asociada a animales)";
      alert(msg);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setNombre("");
    setIdEspecie("");
  };

  const getNombreEspecie = (id) => {
    const esp = especies.find((e) => e.id_especie === id || e.id === id);
    return esp ? esp.nombre : "";
  };

  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        Gestión de Razas
      </Typography>

      {/* Formulario */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <form onSubmit={handleSubmit}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              select
              label="Especie"
              value={idEspecie}
              onChange={(e) => setIdEspecie(e.target.value)}
              fullWidth
            >
              {especies.map((esp) => (
                <MenuItem
                  key={esp.id_especie ?? esp.id}
                  value={esp.id_especie ?? esp.id}
                >
                  {esp.nombre}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Nombre de la raza"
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
              <TableCell>Raza</TableCell>
              <TableCell>Especie</TableCell>
              <TableCell align="right" width="15%">
                Acciones
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {razas.map((raza) => (
              <TableRow key={raza.id_raza ?? raza.id}>
                <TableCell>{raza.id_raza ?? raza.id}</TableCell>
                <TableCell>{raza.nombre}</TableCell>
                <TableCell>{getNombreEspecie(raza.id_especie)}</TableCell>
                <TableCell align="right">
                  <IconButton
                    color="primary"
                    size="small"
                    onClick={() => handleEdit(raza)}
                  >
                    <Edit fontSize="small" />
                  </IconButton>
                  <IconButton
                    color="error"
                    size="small"
                    onClick={() =>
                      handleDelete(raza.id_raza ?? raza.id)
                    }
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {razas.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No hay razas registradas
                </TableCell>
              </TableRow>
            )}
            {loading && (
              <TableRow>
                <TableCell colSpan={4} align="center">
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
