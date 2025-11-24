from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import especies, animales, personas, razas, ingresos, adopciones, atenciones_medicas, inventario, movimientos_inventario, jaulas
from app.routers import seguimientos_adopcion, adoptantes, voluntarios, donantes, usuarios_sistema
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="API Albergue de Mascotas",
    version="1.0.0",
)
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# CORS (luego afinamos orígenes)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 👉 Ruta raíz para probar rápido
@app.get("/")
def read_root():
    return {"message": "API del Albergue de Mascotas funcionando correctamente"}

# Routers
app.include_router(especies.router)
app.include_router(razas.router)
app.include_router(animales.router)
app.include_router(personas.router)
app.include_router(ingresos.router)
app.include_router(adopciones.router)
app.include_router(atenciones_medicas.router)
app.include_router(inventario.router)
app.include_router(movimientos_inventario.router)
app.include_router(jaulas.router)
app.include_router(seguimientos_adopcion.router)
app.include_router(adoptantes.router)
app.include_router(voluntarios.router)
app.include_router(donantes.router)
app.include_router(usuarios_sistema.router)