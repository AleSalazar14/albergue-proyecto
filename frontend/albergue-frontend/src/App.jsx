// src/App.jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layout/MainLayout";

import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import PersonasPage from "./pages/PersonasPage";
import AnimalesPage from "./pages/AnimalesPage";
import EspeciesPage from "./pages/EspeciesPage";
import RazasPage from "./pages/RazasPage";
import AdopcionesPage from "./pages/AdopcionesPage";
import InventarioPage from "./pages/InventarioPage";
import ReportesPage from "./pages/ReportesPage";

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/personas" element={<PersonasPage />} />
          <Route path="/animales" element={<AnimalesPage />} />
          <Route path="/especies" element={<EspeciesPage />} />
          <Route path="/razas" element={<RazasPage />} />
          <Route path="/adopciones" element={<AdopcionesPage />} />
          <Route path="/inventario" element={<InventarioPage />} />
          <Route path="/reportes" element={<ReportesPage />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}



