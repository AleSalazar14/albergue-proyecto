// src/api/animalesApi.js
import api from "./client";

// Obtener todos los animales
export const getAnimales = () =>
  api.get("/api/animales").then((res) => res.data);

// Crear animal
export const createAnimal = (data) =>
  api.post("/api/animales", data).then((res) => res.data);

// Actualizar animal
export const updateAnimal = (id, data) =>
  api.put(`/api/animales/${id}`, data).then((res) => res.data);

// Eliminar animal
export const deleteAnimal = (id) =>
  api.delete(`/api/animales/${id}`).then((res) => res.data);

// Auxiliares para selects
export const getEspecies = () =>
  api.get("/api/especies").then((res) => res.data);

export const getRazas = () =>
  api.get("/api/razas").then((res) => res.data);
