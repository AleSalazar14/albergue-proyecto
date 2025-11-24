from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    Numeric,
    CHAR,
    ForeignKey,
    Text,
    DateTime,
)
from sqlalchemy.orm import relationship

from .database import Base


# ========== ESPECIES ==========

class Especie(Base):
    __tablename__ = "especies"
    __table_args__ = {"schema": "sh_albergue"}

    id_especie = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), unique=True, nullable=False)

    razas = relationship("Raza", back_populates="especie")
    animales = relationship("Animal", back_populates="especie")


# ========== RAZAS ==========

class Raza(Base):
    __tablename__ = "razas"
    __table_args__ = {"schema": "sh_albergue"}

    id_raza = Column(Integer, primary_key=True, index=True)
    id_especie = Column(
        Integer,
        ForeignKey("sh_albergue.especies.id_especie"),
        nullable=False,
    )
    nombre = Column(String(80), nullable=False)

    especie = relationship("Especie", back_populates="razas")
    animales = relationship("Animal", back_populates="raza")


# ========== PERSONAS (supertipo) ==========

class Persona(Base):
    __tablename__ = "personas"
    __table_args__ = {"schema": "sh_albergue"}

    id_persona = Column(Integer, primary_key=True, index=True)
    nombres = Column(String(80), nullable=False)
    apellidos = Column(String(80), nullable=False)
    doc_id = Column(String(30), nullable=True)
    telefono = Column(String(30), nullable=True)
    email = Column(String(120), nullable=True)
    rol = Column(String(30), nullable=False)

    adoptante = relationship(
        "Adoptante",
        back_populates="persona",
        uselist=False,
    )
    voluntario = relationship(
        "Voluntario",
        back_populates="persona",
        uselist=False,
    )
    donante = relationship(
        "Donante",
        back_populates="persona",
        uselist=False,
    )


# ========== ADOPTANTES / VOLUNTARIOS / DONANTES (subtipos) ==========

class Adoptante(Base):
    __tablename__ = "adoptantes"
    __table_args__ = {"schema": "sh_albergue"}

    id_persona = Column(
        Integer,
        ForeignKey("sh_albergue.personas.id_persona"),
        primary_key=True,
    )
    fecha_registro = Column(Date, nullable=False)
    estado_adoptante = Column(String(20), nullable=False)  # ACTIVO, INACTIVO, OBSERVADO

    persona = relationship("Persona", back_populates="adoptante")


class Voluntario(Base):
    __tablename__ = "voluntarios"
    __table_args__ = {"schema": "sh_albergue"}

    id_persona = Column(
        Integer,
        ForeignKey("sh_albergue.personas.id_persona"),
        primary_key=True,
    )
    fecha_ingreso = Column(Date, nullable=False)
    area_apoyo = Column(String(50), nullable=True)  # cuidados, limpieza, difusión, etc.

    persona = relationship("Persona", back_populates="voluntario")


class Donante(Base):
    __tablename__ = "donantes"
    __table_args__ = {"schema": "sh_albergue"}

    id_persona = Column(
        Integer,
        ForeignKey("sh_albergue.personas.id_persona"),
        primary_key=True,
    )
    tipo_donante = Column(String(20), nullable=False)  # INDIVIDUAL, EMPRESA, ONG
    frecuencia = Column(String(20), nullable=True)     # mensual, eventual, anual, etc.

    persona = relationship("Persona", back_populates="donante")



# ========== JAULAS ==========

class Jaula(Base):
    __tablename__ = "jaulas"
    __table_args__ = {"schema": "sh_albergue"}

    id_jaula = Column(Integer, primary_key=True, index=True)
    codigo = Column(String(20), unique=True, nullable=False)
    capacidad = Column(Integer, nullable=False)
    ubicacion = Column(String(100), nullable=True)
    # opcional: relación con ingresos
    ingresos = relationship("Ingreso", back_populates="jaula", cascade="all, delete-orphan", passive_deletes=True)

# ========== ANIMALES ==========

class Animal(Base):
    __tablename__ = "animales"
    __table_args__ = {"schema": "sh_albergue"}

    id_animal = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(60), nullable=True)
    id_especie = Column(
        Integer,
        ForeignKey("sh_albergue.especies.id_especie"),
        nullable=False,
    )
    id_raza = Column(
        Integer,
        ForeignKey("sh_albergue.razas.id_raza"),
        nullable=True,
    )
    sexo = Column(CHAR(1), nullable=False)
    fecha_nac_est = Column(Date, nullable=True)
    peso_kg = Column(Numeric(5, 2), nullable=True)
    estado = Column(String(20), nullable=False)

    especie = relationship("Especie", back_populates="animales")
    raza = relationship("Raza", back_populates="animales")
    adopcion = relationship("Adopcion", back_populates="animal", uselist=False)
    atenciones = relationship("AtencionMedica", back_populates="animal")
# ========== INGRESOS ==========

class Ingreso(Base):
    __tablename__ = "ingresos"
    __table_args__ = {"schema": "sh_albergue"}

    id_ingreso = Column(Integer, primary_key=True, index=True)
    id_animal = Column(
        Integer,
        ForeignKey("sh_albergue.animales.id_animal"),
        nullable=False,
        unique=True,  # un ingreso por animal
    )
    fecha_ingreso = Column(Date, nullable=False)
    motivo = Column(String(120), nullable=True)
    id_jaula = Column(
        Integer,
        ForeignKey("sh_albergue.jaulas.id_jaula"),
        nullable=True,
    )
    observaciones = Column(Text, nullable=True)

    animal = relationship("Animal")
    jaula = relationship("Jaula", back_populates="ingresos")
# ========== ADOPCIONES ==========

class Adopcion(Base):
    __tablename__ = "adopciones"
    __table_args__ = {"schema": "sh_albergue"}

    id_adopcion = Column(Integer, primary_key=True, index=True)
    id_animal = Column(
        Integer,
        ForeignKey("sh_albergue.animales.id_animal"),
        nullable=False,
        unique=True,  # un animal solo puede tener una adopción (según el modelo actual)
    )
    id_persona = Column(
        Integer,
        ForeignKey("sh_albergue.personas.id_persona"),
        nullable=False,
    )
    fecha_adopcion = Column(Date, nullable=False)
    cuota_bs = Column(Numeric(10, 2), nullable=False, default=0)
    estado = Column(String(20), nullable=False)  # COMPLETADA | CANCELADA | PENDIENTE

    animal = relationship("Animal", back_populates="adopcion")
    persona = relationship("Persona")
# ========== ATENCIONES MÉDICAS ==========

class AtencionMedica(Base):
    __tablename__ = "atenciones_medicas"
    __table_args__ = {"schema": "sh_albergue"}

    id_atencion = Column(Integer, primary_key=True, index=True)
    id_animal = Column(
        Integer,
        ForeignKey("sh_albergue.animales.id_animal"),
        nullable=False,
    )
    fecha = Column(Date, nullable=False)
    tipo = Column(String(30), nullable=False)  # VACUNA, DESPARASITACION, CONSULTA, CIRUGIA, CONTROL
    descripcion = Column(Text, nullable=True)
    costo_bs = Column(Numeric(10, 2), nullable=False, default=0)

    animal = relationship("Animal", back_populates="atenciones")
# ========== INVENTARIO ==========

class Inventario(Base):
    __tablename__ = "inventario"
    __table_args__ = {"schema": "sh_albergue"}

    id_item = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    categoria = Column(String(40), nullable=False)  # ALIMENTO, MEDICINA, INSUMO, etc.
    unidad = Column(String(20), nullable=False)     # kg, unidad, litro, etc.
    stock_actual = Column(Numeric(12, 3), nullable=False, default=0)
    stock_minimo = Column(Numeric(12, 3), nullable=False, default=0)

    movimientos = relationship("MovimientoInventario", back_populates="item")


# ========== MOVIMIENTOS DE INVENTARIO ==========

class MovimientoInventario(Base):
    __tablename__ = "movimientos_inventario"
    __table_args__ = {"schema": "sh_albergue"}

    id_mov = Column(Integer, primary_key=True, index=True)
    id_item = Column(
        Integer,
        ForeignKey("sh_albergue.inventario.id_item"),
        nullable=False,
    )
    fecha = Column(DateTime, nullable=False)
    tipo = Column(String(10), nullable=False)  # ENTRADA, SALIDA
    cantidad = Column(Numeric(12, 3), nullable=False)
    referencia = Column(String(120), nullable=True)

    item = relationship("Inventario", back_populates="movimientos")
    id_voluntario = Column(
    Integer,
    ForeignKey("sh_albergue.voluntarios.id_persona"),
    nullable=False
    )

    voluntario = relationship("Voluntario")

# ========== SEGUIMIENTOS DE ADOPCIÓN ==========

class SeguimientoAdopcion(Base):
    __tablename__ = "seguimientos_adopcion"
    __table_args__ = {"schema": "sh_albergue"}

    id_seguimiento = Column(Integer, primary_key=True, index=True)
    id_adopcion = Column(
        Integer,
        ForeignKey("sh_albergue.adopciones.id_adopcion"),
        nullable=False
    )
    fecha_seguimiento = Column(Date, nullable=False)
    tipo = Column(String(30), nullable=False)   # visita, llamada, reporte virtual
    observaciones = Column(Text, nullable=True)
    estado_mascota = Column(String(30), nullable=True)  # bien, enferma, etc.
    id_persona_responsable = Column(
        Integer,
        ForeignKey("sh_albergue.personas.id_persona"),
        nullable=True
    )

    adopcion = relationship("Adopcion")
    responsable = relationship("Persona")
# ========== USUARIOS DEL SISTEMA ==========

class UsuarioSistema(Base):
    __tablename__ = "usuarios_sistema"
    __table_args__ = {"schema": "sh_albergue"}

    id_usuario = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), nullable=False, unique=True)
    password_hash = Column(String(200), nullable=False)
    rol_sistema = Column(String(20), nullable=False)  # ADMIN, OPERADOR, CONSULTA
    id_persona = Column(
        Integer,
        ForeignKey("sh_albergue.personas.id_persona"),
        nullable=True,
    )

    persona = relationship("Persona")
