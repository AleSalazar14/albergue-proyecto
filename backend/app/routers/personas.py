from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/personas",
    tags=["Personas"],
)


def _cargar_flags_subtipos(db: Session, persona: models.Persona) -> schemas.PersonaRead:
    """Devuelve un PersonaRead con flags de adoptante/voluntario/donante."""
    es_adoptante = persona.adoptante is not None
    es_voluntario = persona.voluntario is not None
    es_donante = persona.donante is not None

    data = schemas.PersonaRead(
        id_persona=persona.id_persona,
        nombres=persona.nombres,
        apellidos=persona.apellidos,
        doc_id=persona.doc_id,
        telefono=persona.telefono,
        email=persona.email,
        rol=persona.rol,
        es_adoptante=es_adoptante,
        es_voluntario=es_voluntario,
        es_donante=es_donante,
    )
    return data


@router.get("/", response_model=List[schemas.PersonaRead])
def listar_personas(
    rol: Optional[str] = Query(None, description="Filtrar por rol general (ADOPTANTE, VOLUNTARIO, DONANTE, etc.)"),
    db: Session = Depends(get_db),
):
    query = db.query(models.Persona)
    if rol:
        query = query.filter(models.Persona.rol == rol)
    personas = query.order_by(models.Persona.id_persona).all()
    return [_cargar_flags_subtipos(db, p) for p in personas]


@router.get("/{id_persona}", response_model=schemas.PersonaRead)
def obtener_persona(id_persona: int, db: Session = Depends(get_db)):
    persona = db.query(models.Persona).get(id_persona)
    if not persona:
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    return _cargar_flags_subtipos(db, persona)


@router.post("/", response_model=schemas.PersonaRead, status_code=status.HTTP_201_CREATED)
def crear_persona(data: schemas.PersonaCreate, db: Session = Depends(get_db)):
    persona = models.Persona(
        nombres=data.nombres,
        apellidos=data.apellidos,
        doc_id=data.doc_id,
        telefono=data.telefono,
        email=data.email,
        rol=data.rol,
    )
    db.add(persona)
    db.commit()
    db.refresh(persona)

    # Crear subtipos según flags
    if data.es_adoptante:
        adop = models.Adoptante(
            id_persona=persona.id_persona,
            fecha_registro=date.today(),
            estado_adoptante="ACTIVO",
        )
        db.add(adop)

    if data.es_voluntario:
        vol = models.Voluntario(
            id_persona=persona.id_persona,
            fecha_ingreso=date.today(),
            area_apoyo="",
        )
        db.add(vol)

    if data.es_donante:
        don = models.Donante(
            id_persona=persona.id_persona,
            tipo_donante="INDIVIDUAL",
            frecuencia=None,
        )
        db.add(don)

    db.commit()
    db.refresh(persona)

    return _cargar_flags_subtipos(db, persona)


@router.put("/{id_persona}", response_model=schemas.PersonaRead)
def actualizar_persona(
    id_persona: int,
    data: schemas.PersonaUpdate,
    db: Session = Depends(get_db),
):
    persona = db.query(models.Persona).get(id_persona)
    if not persona:
        raise HTTPException(status_code=404, detail="Persona no encontrada")

    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(persona, field, value)

    db.commit()
    db.refresh(persona)
    return _cargar_flags_subtipos(db, persona)


@router.delete("/{id_persona}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_persona(id_persona: int, db: Session = Depends(get_db)):
    persona = db.query(models.Persona).get(id_persona)
    if not persona:
        raise HTTPException(status_code=404, detail="Persona no encontrada")

    db.delete(persona)
    db.commit()
    return None
