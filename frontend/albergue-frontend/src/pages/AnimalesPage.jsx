// src/pages/AnimalesPage.jsx
import { useEffect, useState, useMemo } from "react";
import {
  Box,
  Button,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Stack,
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import {
  getAnimales,
  createAnimal,
  updateAnimal,
  deleteAnimal,
  getEspecies,
  getRazas,
} from "../api/animalesApi";

const estadosOptions = [
  "EN_INGRESO",
  "EN_ALBERGUE",
  "ADOPTADO",
  "FALLECIDO",
];

export default function AnimalesPage() {
  const [animales, setAnimales] = useState([]);
  const [especies, setEspecies] = useState([]);
  const [razas, setRazas] = useState([]);
  const [loading, setLoading] = useState(false);

  const [openForm, setOpenForm] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [formValues, setFormValues] = useState({
    nombre: "",
    id_especie: "",
    id_raza: "",
    sexo: "M",
    fecha_nac_est: "",
    peso_kg: "",
    estado: "EN_ALBERGUE",
  });

  // Razas filtradas por especie seleccionada
  const razasFiltradas = useMemo(() => {
    if (!formValues.id_especie) return razas;
    return razas.filter(
      (r) => String(r.id_especie) === String(formValues.id_especie)
    );
  }, [razas, formValues.id_especie]);

  const cargarDatosIniciales = async () => {
    try {
      setLoading(true);
      const [anim, esp, rz] = await Promise.all([
        getAnimales(),
        getEspecies(),
        getRazas(),
      ]);
      setAnimales(anim);
      setEspecies(esp);
      setRazas(rz);
    } catch (error) {
      console.error("Error cargando datos de animales:", error);
      alert("Error cargando animales/especies/razas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  const handleOpenNew = () => {
    setEditingAnimal(null);
    setFormValues({
      nombre: "",
      id_especie: "",
      id_raza: "",
      sexo: "M",
      fecha_nac_est: "",
      peso_kg: "",
      estado: "EN_ALBERGUE",
    });
    setOpenForm(true);
  };

  const handleOpenEdit = (animal) => {
    setEditingAnimal(animal);
    setFormValues({
      nombre: animal.nombre || "",
      id_especie: animal.id_especie || "",
      id_raza: animal.id_raza || "",
      sexo: animal.sexo || "M",
      fecha_nac_est: animal.fecha_nac_est || "",
      peso_kg: animal.peso_kg ?? "",
      estado: animal.estado || "EN_ALBERGUE",
    });
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    setOpenForm(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Si cambia especie, limpiar raza
    if (name === "id_especie") {
      setFormValues((prev) => ({
        ...prev,
        id_especie: value,
        id_raza: "",
      }));
    } else {
      setFormValues((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async () => {
    try {
      // Validaciones mínimas
      if (!formValues.id_especie || !formValues.sexo) {
        alert("Especie y sexo son obligatorios");
        return;
      }

      const payload = {
        ...formValues,
        id_especie: formValues.id_especie
          ? Number(formValues.id_especie)
          : null,
        id_raza: formValues.id_raza ? Number(formValues.id_raza) : null,
        peso_kg:
          formValues.peso_kg === "" || formValues.peso_kg === null
            ? null
            : Number(formValues.peso_kg),
        fecha_nac_est:
          formValues.fecha_nac_est === "" ? null : formValues.fecha_nac_est,
      };

      if (editingAnimal) {
        await updateAnimal(editingAnimal.id_animal, payload);
      } else {
        await createAnimal(payload);
      }

      await cargarDatosIniciales();
      setOpenForm(false);
    } catch (error) {
      console.error("Error guardando animal:", error);
      alert("Error al guardar el animal");
    }
  };

  const handleDelete = async (animal) => {
    if (
      !window.confirm(
        `¿Seguro que deseas eliminar al animal "${animal.nombre || ""}"?`
      )
    ) {
      return;
    }
    try {
      await deleteAnimal(animal.id_animal);
      await cargarDatosIniciales();
    } catch (error) {
      console.error("Error eliminando animal:", error);
      alert("No se pudo eliminar el animal (ver consola)");
    }
  };

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Typography variant="h5" fontWeight="bold">
          Gestión de Animales
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenNew}
        >
          Nuevo animal
        </Button>
      </Stack>

      <Paper elevation={1}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Especie</TableCell>
                <TableCell>Raza</TableCell>
                <TableCell>Sexo</TableCell>
                <TableCell>Edad (fecha nac. est.)</TableCell>
                <TableCell>Peso (kg)</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {animales.map((animal) => {
                const especie = especies.find(
                  (e) => e.id_especie === animal.id_especie
                );
                const raza = razas.find((r) => r.id_raza === animal.id_raza);
                return (
                  <TableRow key={animal.id_animal}>
                    <TableCell>{animal.id_animal}</TableCell>
                    <TableCell>{animal.nombre}</TableCell>
                    <TableCell>{especie?.nombre || "-"}</TableCell>
                    <TableCell>{raza?.nombre || "-"}</TableCell>
                    <TableCell>{animal.sexo}</TableCell>
                    <TableCell>
                      {animal.fecha_nac_est ? animal.fecha_nac_est : "-"}
                    </TableCell>
                    <TableCell>
                      {animal.peso_kg !== null && animal.peso_kg !== undefined
                        ? animal.peso_kg
                        : "-"}
                    </TableCell>
                    <TableCell>{animal.estado}</TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenEdit(animal)}
                      >
                        <Edit fontSize="inherit" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(animal)}
                      >
                        <Delete fontSize="inherit" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}

              {animales.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    No hay animales registrados.
                  </TableCell>
                </TableRow>
              )}

              {loading && (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    Cargando...
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Dialogo formulario */}
      <Dialog open={openForm} onClose={handleCloseForm} fullWidth maxWidth="sm">
        <DialogTitle>
          {editingAnimal ? "Editar animal" : "Nuevo animal"}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Nombre"
              name="nombre"
              value={formValues.nombre}
              onChange={handleChange}
              fullWidth
            />

            <Stack direction="row" spacing={2}>
              <FormControl fullWidth>
                <InputLabel id="especie-label">Especie</InputLabel>
                <Select
                  labelId="especie-label"
                  label="Especie"
                  name="id_especie"
                  value={formValues.id_especie}
                  onChange={handleChange}
                  required
                >
                  {especies.map((esp) => (
                    <MenuItem key={esp.id_especie} value={esp.id_especie}>
                      {esp.nombre}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel id="raza-label">Raza</InputLabel>
                <Select
                  labelId="raza-label"
                  label="Raza"
                  name="id_raza"
                  value={formValues.id_raza}
                  onChange={handleChange}
                  disabled={!formValues.id_especie}
                >
                  {razasFiltradas.map((rz) => (
                    <MenuItem key={rz.id_raza} value={rz.id_raza}>
                      {rz.nombre}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            <Stack direction="row" spacing={2}>
              <FormControl fullWidth>
                <InputLabel id="sexo-label">Sexo</InputLabel>
                <Select
                  labelId="sexo-label"
                  label="Sexo"
                  name="sexo"
                  value={formValues.sexo}
                  onChange={handleChange}
                  required
                >
                  <MenuItem value="M">Macho</MenuItem>
                  <MenuItem value="F">Hembra</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="Fecha nac. estimada"
                type="date"
                name="fecha_nac_est"
                value={formValues.fecha_nac_est || ""}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Stack>

            <Stack direction="row" spacing={2}>
              <TextField
                label="Peso (kg)"
                name="peso_kg"
                type="number"
                inputProps={{ step: "0.1", min: 0 }}
                value={formValues.peso_kg}
                onChange={handleChange}
                fullWidth
              />

              <FormControl fullWidth>
                <InputLabel id="estado-label">Estado</InputLabel>
                <Select
                  labelId="estado-label"
                  label="Estado"
                  name="estado"
                  value={formValues.estado}
                  onChange={handleChange}
                >
                  {estadosOptions.map((op) => (
                    <MenuItem key={op} value={op}>
                      {op}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseForm}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmit}>
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
