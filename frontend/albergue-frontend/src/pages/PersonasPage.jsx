// src/pages/PersonasPage.jsx
import { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  MenuItem,
  Stack,
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  fetchPersonas,
  createPersona,
  updatePersona,
  deletePersona,
} from "../api/personasApi";

const ROLES = [
  "ADOPTANTE",
  "VOLUNTARIO",
  "DONANTE",
  "CIUDADANA",
  "ADMIN",
];

export default function PersonasPage() {
  const queryClient = useQueryClient();

  // Estado para diálogo
  const [open, setOpen] = useState(false);
  const [editando, setEditando] = useState(null); // persona en edición o null

  // React Hook Form
  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      nombres: "",
      apellidos: "",
      doc_id: "",
      telefono: "",
      email: "",
      rol: "ADOPTANTE",
    },
  });

  // Query: listar personas
  const {
    data: personas,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["personas"],
    queryFn: fetchPersonas,
  });

  // Mutations: crear, actualizar, eliminar
  const crearMutation = useMutation({
    mutationFn: createPersona,
    onSuccess: () => {
      queryClient.invalidateQueries(["personas"]);
      handleClose();
    },
  });

  const actualizarMutation = useMutation({
    mutationFn: ({ id_persona, data }) => updatePersona(id_persona, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["personas"]);
      handleClose();
    },
  });

  const eliminarMutation = useMutation({
    mutationFn: deletePersona,
    onSuccess: () => {
      queryClient.invalidateQueries(["personas"]);
    },
  });

  const handleOpenNuevo = () => {
    setEditando(null);
    reset({
      nombres: "",
      apellidos: "",
      doc_id: "",
      telefono: "",
      email: "",
      rol: "ADOPTANTE",
    });
    setOpen(true);
  };

  const handleOpenEditar = (persona) => {
    setEditando(persona);
    reset({
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      doc_id: persona.doc_id || "",
      telefono: persona.telefono || "",
      email: persona.email || "",
      rol: persona.rol || "ADOPTANTE",
    });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditando(null);
  };

  const onSubmit = (formData) => {
    if (editando) {
      actualizarMutation.mutate({
        id_persona: editando.id_persona,
        data: formData,
      });
    } else {
      crearMutation.mutate(formData);
    }
  };

  const handleEliminar = (persona) => {
    if (window.confirm(`¿Eliminar a ${persona.nombres} ${persona.apellidos}?`)) {
      eliminarMutation.mutate(persona.id_persona);
    }
  };

  return (
    <Box p={2}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5">Gestión de Personas</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenNuevo}
        >
          Nueva persona
        </Button>
      </Stack>

      {isLoading && <Typography>Cargando personas...</Typography>}
      {isError && (
        <Typography color="error">
          Error al cargar personas. Revisa el backend.
        </Typography>
      )}

      {!isLoading && !isError && (
        <TableContainer component={Paper} sx={{
          mt: 2,
          maxHeight: "calc(100vh - 260px)",
          overflowY: "auto",
        }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Nombres</TableCell>
                <TableCell>Apellidos</TableCell>
                <TableCell>Doc. ID</TableCell>
                <TableCell>Teléfono</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Rol</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {personas?.map((p) => (
                <TableRow key={p.id_persona}>
                  <TableCell>{p.id_persona}</TableCell>
                  <TableCell>{p.nombres}</TableCell>
                  <TableCell>{p.apellidos}</TableCell>
                  <TableCell>{p.doc_id}</TableCell>
                  <TableCell>{p.telefono}</TableCell>
                  <TableCell>{p.email}</TableCell>
                  <TableCell>{p.rol}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleOpenEditar(p)}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleEliminar(p)}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}

              {personas?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    No hay personas registradas.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Diálogo Crear / Editar */}
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>
          {editando ? "Editar persona" : "Nueva persona"}
        </DialogTitle>
        <DialogContent dividers>
          <Box
            component="form"
            id="form-persona"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 2 }}
          >
            <TextField
              label="Nombres"
              fullWidth
              {...register("nombres", { required: true })}
            />
            <TextField
              label="Apellidos"
              fullWidth
              {...register("apellidos", { required: true })}
            />
            <TextField label="Doc. ID" fullWidth {...register("doc_id")} />
            <TextField label="Teléfono" fullWidth {...register("telefono")} />
            <TextField label="Email" fullWidth {...register("email")} />
            <TextField
              select
              label="Rol"
              fullWidth
              defaultValue="ADOPTANTE"
              {...register("rol")}
            >
              {ROLES.map((rol) => (
                <MenuItem key={rol} value={rol}>
                  {rol}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button
            type="submit"
            form="form-persona"
            variant="contained"
            disabled={crearMutation.isPending || actualizarMutation.isPending}
          >
            {editando ? "Guardar cambios" : "Crear"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
