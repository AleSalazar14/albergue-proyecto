// src/pages/InventarioPage.jsx
import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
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
import { Add, Edit, Delete, SyncAlt } from "@mui/icons-material";

import {
  getInventario,
  createItemInventario,
  updateItemInventario,
  deleteItemInventario,
  createMovimientoInventario,
} from "../api/inventarioApi";

const tipoMovimientoOptions = ["ENTRADA", "SALIDA"];

export default function InventarioPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Formulario de ítems
  const [openForm, setOpenForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formValues, setFormValues] = useState({
    nombre: "",
    categoria: "",
    unidad: "",
    stock_actual: "",
    stock_minimo: "",
  });

  // Formulario de movimiento
  const [openMovForm, setOpenMovForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [movValues, setMovValues] = useState({
    tipo: "ENTRADA",
    cantidad: "",
    referencia: "",
  });

  const cargarInventario = async () => {
    try {
      setLoading(true);
      const data = await getInventario();
      setItems(data);
    } catch (error) {
      console.error("Error cargando inventario:", error);
      alert("Error al cargar el inventario");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarInventario();
  }, []);

  // ================= FORM ÍTEM =================

  const handleOpenNewItem = () => {
    setEditingItem(null);
    setFormValues({
      nombre: "",
      categoria: "",
      unidad: "",
      stock_actual: "",
      stock_minimo: "",
    });
    setOpenForm(true);
  };

  const handleOpenEditItem = (item) => {
    setEditingItem(item);
    setFormValues({
      nombre: item.nombre || "",
      categoria: item.categoria || "",
      unidad: item.unidad || "",
      stock_actual:
        item.stock_actual !== null && item.stock_actual !== undefined
          ? String(item.stock_actual)
          : "",
      stock_minimo:
        item.stock_minimo !== null && item.stock_minimo !== undefined
          ? String(item.stock_minimo)
          : "",
    });
    setOpenForm(true);
  };

  const handleChangeItem = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitItem = async () => {
    if (!formValues.nombre.trim()) {
      alert("El nombre del ítem es obligatorio");
      return;
    }
    if (!formValues.categoria.trim()) {
      alert("La categoría es obligatoria");
      return;
    }
    if (!formValues.unidad.trim()) {
      alert("La unidad es obligatoria");
      return;
    }

    const payload = {
      nombre: formValues.nombre.trim(),
      categoria: formValues.categoria.trim(),
      unidad: formValues.unidad.trim(),
      stock_actual:
        formValues.stock_actual === "" ? 0 : Number(formValues.stock_actual),
      stock_minimo:
        formValues.stock_minimo === "" ? 0 : Number(formValues.stock_minimo),
    };

    try {
      if (editingItem) {
        await updateItemInventario(editingItem.id_item, payload);
      } else {
        await createItemInventario(payload);
      }
      setOpenForm(false);
      await cargarInventario();
    } catch (error) {
      console.error("Error guardando ítem de inventario:", error);
      const msg =
        error.response?.data?.detail || "No se pudo guardar el ítem";
      alert(msg);
    }
  };

  const handleDeleteItem = async (item) => {
    if (!window.confirm(`¿Eliminar el ítem "${item.nombre}"?`)) return;
    try {
      await deleteItemInventario(item.id_item);
      await cargarInventario();
    } catch (error) {
      console.error("Error eliminando ítem:", error);
      const msg =
        error.response?.data?.detail || "No se pudo eliminar el ítem";
      alert(msg);
    }
  };

  // ================= FORM MOVIMIENTO =================

  const handleOpenMovimiento = (item) => {
    setSelectedItem(item);
    setMovValues({
      tipo: "ENTRADA",
      cantidad: "",
      referencia: "",
    });
    setOpenMovForm(true);
  };

  const handleChangeMov = (e) => {
    const { name, value } = e.target;
    setMovValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitMovimiento = async () => {
    if (!movValues.cantidad || Number(movValues.cantidad) <= 0) {
      alert("La cantidad debe ser mayor a cero");
      return;
    }
    if (!movValues.tipo) {
      alert("El tipo de movimiento es obligatorio");
      return;
    }

    const payload = {
      id_item: selectedItem.id_item,
      tipo: movValues.tipo,
      cantidad: Number(movValues.cantidad),
      referencia: movValues.referencia || null,
      id_voluntario: 4, // 👈 POR AHORA FIJO (Juan)
    };




    try {
      await createMovimientoInventario(payload);
      setOpenMovForm(false);
      await cargarInventario();
    } catch (error) {
      console.error("Error registrando movimiento:", error);
      const msg =
        error.response?.data?.detail || "No se pudo registrar el movimiento";
      alert(msg);
    }
  };

  return (
    <Box p={3}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        mb={3}
      >
        <Typography variant="h5" fontWeight="bold">
          Gestión de Inventario
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenNewItem}
        >
          Nuevo ítem
        </Button>
      </Stack>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Nombre</TableCell>
              <TableCell>Categoría</TableCell>
              <TableCell>Unidad</TableCell>
              <TableCell align="right">Stock actual</TableCell>
              <TableCell align="right">Stock mínimo</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => (
              <TableRow
                key={item.id_item}
                sx={
                  item.stock_actual <= item.stock_minimo
                    ? { bgcolor: "rgba(255, 0, 0, 0.06)" }
                    : {}
                }
              >
                <TableCell>{item.id_item}</TableCell>
                <TableCell>{item.nombre}</TableCell>
                <TableCell>{item.categoria}</TableCell>
                <TableCell>{item.unidad}</TableCell>
                <TableCell align="right">{item.stock_actual}</TableCell>
                <TableCell align="right">{item.stock_minimo}</TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => handleOpenEditItem(item)}
                  >
                    <Edit fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="secondary"
                    onClick={() => handleOpenMovimiento(item)}
                    title="Registrar entrada/salida"
                  >
                    <SyncAlt fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDeleteItem(item)}
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}

            {items.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No hay ítems de inventario registrados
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

      {/* ===== DIÁLOGO ÍTEM ===== */}
      <Dialog open={openForm} onClose={() => setOpenForm(false)} fullWidth>
        <DialogTitle>
          {editingItem ? "Editar ítem de inventario" : "Nuevo ítem de inventario"}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Nombre"
              name="nombre"
              value={formValues.nombre}
              onChange={handleChangeItem}
              fullWidth
            />
            <TextField
              label="Categoría"
              name="categoria"
              value={formValues.categoria}
              onChange={handleChangeItem}
              fullWidth
            />
            <TextField
              label="Unidad"
              name="unidad"
              placeholder="kg, paquete, frasco..."
              value={formValues.unidad}
              onChange={handleChangeItem}
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Stock actual"
                name="stock_actual"
                type="number"
                inputProps={{ min: 0, step: "0.001" }}
                value={formValues.stock_actual}
                onChange={handleChangeItem}
                fullWidth
              />
              <TextField
                label="Stock mínimo"
                name="stock_minimo"
                type="number"
                inputProps={{ min: 0, step: "0.001" }}
                value={formValues.stock_minimo}
                onChange={handleChangeItem}
                fullWidth
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenForm(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmitItem}>
            Guardar
          </Button>
        </DialogActions>
      </Dialog>

      {/* ===== DIÁLOGO MOVIMIENTO ===== */}
      <Dialog
        open={openMovForm}
        onClose={() => setOpenMovForm(false)}
        fullWidth
      >
        <DialogTitle>
          Registrar movimiento para:{" "}
          {selectedItem ? selectedItem.nombre : ""}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} mt={1}>
            <FormControl fullWidth>
              <InputLabel id="tipo-mov-label">Tipo</InputLabel>
              <Select
                labelId="tipo-mov-label"
                label="Tipo"
                name="tipo"
                value={movValues.tipo}
                onChange={handleChangeMov}
              >
                {tipoMovimientoOptions.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Cantidad"
              name="cantidad"
              type="number"
              inputProps={{ min: 0, step: "0.001" }}
              value={movValues.cantidad}
              onChange={handleChangeMov}
              fullWidth
            />

            <TextField
              label="Referencia / motivo"
              name="referencia"
              value={movValues.referencia}
              onChange={handleChangeMov}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenMovForm(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmitMovimiento}>
            Registrar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
