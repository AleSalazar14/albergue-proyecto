// src/api/reportesApi.js
import api from "./client";

// ------------------------------
// 📌 OBTENER DATOS (JSON)
// ------------------------------

export const getReporteInventario = async () => {
  const res = await api.get("/api/reportes/inventario");
  return res.data;
};

export const getReporteAdopciones = async () => {
  const res = await api.get("/api/reportes/adopciones");
  return res.data;
};

export const getReporteAnimales = async () => {
  const res = await api.get("/api/reportes/animales");
  return res.data;
};

// ------------------------------
// 📌 DESCARGAR PDF
// ------------------------------

export const descargarReporteInventarioPDF = async () => {
  const res = await api.get("/api/reportes/inventario/pdf", {
    responseType: "blob",
  });
  return res.data;
};

export const descargarReporteAdopcionesPDF = async () => {
  const res = await api.get("/api/reportes/adopciones/pdf", {
    responseType: "blob",
  });
  return res.data;
};

export const descargarReporteAnimalesPDF = async () => {
  const res = await api.get("/api/reportes/animales/pdf", {
    responseType: "blob",
  });
  return res.data;
};
