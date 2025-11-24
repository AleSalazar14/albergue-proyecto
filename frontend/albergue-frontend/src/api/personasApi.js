// src/api/personasApi.js
import api from "./client";

// GET /api/personas
export const fetchPersonas = async () => {
  const res = await api.get("/api/personas");
  return res.data;
};

// POST /api/personas
export const createPersona = async (data) => {
  const res = await api.post("/api/personas", data);
  return res.data;
};

// PUT /api/personas/{id_persona}
export const updatePersona = async (id_persona, data) => {
  const res = await api.put(`/api/personas/${id_persona}`, data);
  return res.data;
};

// DELETE /api/personas/{id_persona}
export const deletePersona = async (id_persona) => {
  await api.delete(`/api/personas/${id_persona}`);
};
