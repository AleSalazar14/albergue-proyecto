// src/api/inventarioApi.js
import api from "./client";

// ====== ÍTEMS DE INVENTARIO ======

export const getInventario = () =>
  api.get("/api/inventario").then((res) => res.data);

export const createItemInventario = (data) =>
  api.post("/api/inventario", data).then((res) => res.data);

export const updateItemInventario = (id, data) =>
  api.put(`/api/inventario/${id}`, data).then((res) => res.data);

export const deleteItemInventario = (id) =>
  api.delete(`/api/inventario/${id}`).then((res) => res.data);

// ====== MOVIMIENTOS DE INVENTARIO (ENTRADAS / SALIDAS) ======

export const createMovimientoInventario = (data) =>
  api.post("/api/movimientos-inventario", data).then((res) => res.data);
