from datetime import date
from typing import Optional
from pydantic import BaseModel
from datetime import datetime, date
# ================== ESPECIES ==================

class EspecieBase(BaseModel):
    nombre: str


class EspecieCreate(EspecieBase):
    pass


class EspecieRead(EspecieBase):
    id_especie: int

    class Config:
        from_attributes = True  # reemplaza orm_mode en Pydantic v2


# ================== ANIMALES ==================

class AnimalBase(BaseModel):
    nombre: Optional[str] = None
    id_especie: int
    id_raza: Optional[int] = None
    sexo: str
    fecha_nac_est: Optional[date] = None
    peso_kg: Optional[float] = None
    estado: str


class AnimalCreate(AnimalBase):
    pass


class AnimalUpdate(BaseModel):
    nombre: Optional[str] = None
    id_especie: Optional[int] = None
    id_raza: Optional[int] = None
    sexo: Optional[str] = None
    fecha_nac_est: Optional[date] = None
    peso_kg: Optional[float] = None
    estado: Optional[str] = None


class AnimalRead(AnimalBase):
    id_animal: int

    class Config:
        from_attributes = True


# ================== PERSONAS ==================

class PersonaBase(BaseModel):
    nombres: str
    apellidos: str
    doc_id: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None
    rol: str


class PersonaCreate(PersonaBase):
    es_adoptante: bool = False
    es_voluntario: bool = False
    es_donante: bool = False


class PersonaUpdate(BaseModel):
    nombres: Optional[str] = None
    apellidos: Optional[str] = None
    doc_id: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None
    rol: Optional[str] = None


class PersonaRead(PersonaBase):
    id_persona: int
    es_adoptante: bool = False
    es_voluntario: bool = False
    es_donante: bool = False

    class Config:
        from_attributes = True
# ================== RAZAS ==================

class RazaBase(BaseModel):
    nombre: str
    id_especie: int


class RazaCreate(RazaBase):
    pass


class RazaUpdate(BaseModel):
    nombre: Optional[str] = None
    id_especie: Optional[int] = None


class RazaRead(RazaBase):
    id_raza: int

    class Config:
        from_attributes = True
# ================== INGRESOS ==================

class IngresoBase(BaseModel):
    id_animal: int
    fecha_ingreso: Optional[date] = None
    motivo: Optional[str] = None
    id_jaula: Optional[int] = None
    observaciones: Optional[str] = None


class IngresoCreate(IngresoBase):
    pass


class IngresoUpdate(BaseModel):
    fecha_ingreso: Optional[date] = None
    motivo: Optional[str] = None
    id_jaula: Optional[int] = None
    observaciones: Optional[str] = None


class IngresoRead(IngresoBase):
    id_ingreso: int

    class Config:
        from_attributes = True
# ================== ADOPCIONES ==================

class AdopcionBase(BaseModel):
    id_animal: int
    id_persona: int
    fecha_adopcion: Optional[date] = None
    cuota_bs: float = 0
    estado: str = "COMPLETADA"  # COMPLETADA | CANCELADA | PENDIENTE


class AdopcionCreate(AdopcionBase):
    pass


class AdopcionUpdate(BaseModel):
    id_persona: Optional[int] = None
    fecha_adopcion: Optional[date] = None
    cuota_bs: Optional[float] = None
    estado: Optional[str] = None


class AdopcionRead(AdopcionBase):
    id_adopcion: int

    class Config:
        from_attributes = True
# ================== ATENCIONES MÉDICAS ==================

class AtencionMedicaBase(BaseModel):
    id_animal: int
    fecha: Optional[date] = None
    tipo: str
    descripcion: Optional[str] = None
    costo_bs: float = 0.0


class AtencionMedicaCreate(AtencionMedicaBase):
    pass


class AtencionMedicaUpdate(BaseModel):
    fecha: Optional[date] = None
    tipo: Optional[str] = None
    descripcion: Optional[str] = None
    costo_bs: Optional[float] = None


class AtencionMedicaRead(AtencionMedicaBase):
    id_atencion: int

    class Config:
        from_attributes = True
# ================== INVENTARIO ==================

class InventarioBase(BaseModel):
    nombre: str
    categoria: str
    unidad: str
    stock_actual: float = 0.0
    stock_minimo: float = 0.0


class InventarioCreate(InventarioBase):
    pass


class InventarioUpdate(BaseModel):
    nombre: Optional[str] = None
    categoria: Optional[str] = None
    unidad: Optional[str] = None
    stock_actual: Optional[float] = None
    stock_minimo: Optional[float] = None


class InventarioRead(InventarioBase):
    id_item: int

    class Config:
        from_attributes = True


# ================== MOVIMIENTOS DE INVENTARIO ==================

class MovimientoInventarioBase(BaseModel):
    id_item: int
    tipo: str           # ENTRADA o SALIDA
    cantidad: float
    referencia: Optional[str] = None


class MovimientoInventarioCreate(MovimientoInventarioBase):
    pass


# Para simplificar, sólo permitimos actualizar referencia
class MovimientoInventarioUpdate(BaseModel):
    referencia: Optional[str] = None


class MovimientoInventarioRead(MovimientoInventarioBase):
    id_mov: int
    fecha: datetime

    class Config:
        from_attributes = True
# ================== JAULAS ==================

class JaulaBase(BaseModel):
    codigo: str
    capacidad: int
    ubicacion: Optional[str] = None


class JaulaCreate(JaulaBase):
    pass


class JaulaUpdate(BaseModel):
    codigo: Optional[str] = None
    capacidad: Optional[int] = None
    ubicacion: Optional[str] = None


class JaulaRead(JaulaBase):
    id_jaula: int

    class Config:
        from_attributes = True
# ================== SEGUIMIENTOS DE ADOPCIÓN ==================

class SeguimientoAdopcionBase(BaseModel):
    id_adopcion: int
    fecha_seguimiento: Optional[date] = None
    tipo: str
    observaciones: Optional[str] = None
    estado_mascota: Optional[str] = None
    id_persona_responsable: Optional[int] = None


class SeguimientoAdopcionCreate(SeguimientoAdopcionBase):
    pass


class SeguimientoAdopcionUpdate(BaseModel):
    fecha_seguimiento: Optional[date] = None
    tipo: Optional[str] = None
    observaciones: Optional[str] = None
    estado_mascota: Optional[str] = None
    id_persona_responsable: Optional[int] = None


class SeguimientoAdopcionRead(SeguimientoAdopcionBase):
    id_seguimiento: int

    class Config:
        from_attributes = True
# ================== ADOPTANTES ==================

class AdoptanteBase(BaseModel):
    id_persona: int
    fecha_registro: Optional[date] = None
    estado_adoptante: str = "ACTIVO"


class AdoptanteCreate(AdoptanteBase):
    pass


class AdoptanteUpdate(BaseModel):
    fecha_registro: Optional[date] = None
    estado_adoptante: Optional[str] = None


class AdoptanteRead(AdoptanteBase):
    class Config:
        from_attributes = True
# ================== VOLUNTARIOS ==================

class VoluntarioBase(BaseModel):
    id_persona: int
    fecha_ingreso: Optional[date] = None
    area_apoyo: Optional[str] = None


class VoluntarioCreate(VoluntarioBase):
    pass


class VoluntarioUpdate(BaseModel):
    fecha_ingreso: Optional[date] = None
    area_apoyo: Optional[str] = None


class VoluntarioRead(VoluntarioBase):
    class Config:
        from_attributes = True
# ================== DONANTES ==================

class DonanteBase(BaseModel):
    id_persona: int
    tipo_donante: str
    frecuencia: Optional[str] = None


class DonanteCreate(DonanteBase):
    pass


class DonanteUpdate(BaseModel):
    tipo_donante: Optional[str] = None
    frecuencia: Optional[str] = None


class DonanteRead(DonanteBase):
    class Config:
        from_attributes = True
# ================== USUARIOS DEL SISTEMA ==================

class UsuarioSistemaBase(BaseModel):
    username: str
    password_hash: str
    rol_sistema: str
    id_persona: Optional[int] = None


class UsuarioSistemaCreate(UsuarioSistemaBase):
    pass


class UsuarioSistemaUpdate(BaseModel):
    username: Optional[str] = None
    password_hash: Optional[str] = None
    rol_sistema: Optional[str] = None
    id_persona: Optional[int] = None


class UsuarioSistemaRead(UsuarioSistemaBase):
    id_usuario: int

    class Config:
        from_attributes = True
