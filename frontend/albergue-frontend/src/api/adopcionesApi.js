// src/api/adopcionesApi.js
import api from "./client";

// Listar adopciones
export const getAdopciones = () =>
  api.get("/adopciones").then((res) => res.data);

// Crear adopción
export const createAdopcion = (data) =>
  api.post("/adopciones", data).then((res) => res.data);

// Actualizar adopción
export const updateAdopcion = (id, data) =>
  api.put(`/adopciones/${id}`, data).then((res) => res.data);

// Eliminar adopción
export const deleteAdopcion = (id) =>
  api.delete(`/adopciones/${id}`).then((res) => res.data);
