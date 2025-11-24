from typing import List, Optional
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/adoptantes",
    tags=["Adoptantes"],
)


@router.get("/", response_model=List[schemas.AdoptanteRead])
def listar_adoptantes(
    estado: Optional[str] = Query(None, description="Filtrar por estado del adoptante"),
    db: Session = Depends(get_db),
):
    query = db.query(models.Adoptante)

    if estado is not None:
        query = query.filter(models.Adoptante.estado_adoptante == estado)

    return query.order_by(models.Adoptante.fecha_registro.desc()).all()


@router.get("/{id_persona}", response_model=schemas.AdoptanteRead)
def obtener_adoptante(id_persona: int, db: Session = Depends(get_db)):
    adoptante = db.query(models.Adoptante).get(id_persona)
    if not adoptante:
        raise HTTPException(status_code=404, detail="Adoptante no encontrado")
    return adoptante


@router.post("/", response_model=schemas.AdoptanteRead, status_code=status.HTTP_201_CREATED)
def crear_adoptante(data: schemas.AdoptanteCreate, db: Session = Depends(get_db)):
    # Verificar que la persona exista
    persona = db.query(models.Persona).get(data.id_persona)
    if not persona:
        raise HTTPException(status_code=400, detail="Persona inválida")

    # Verificar que no sea ya adoptante
    ya_adoptante = db.query(models.Adoptante).get(data.id_persona)
    if ya_adoptante:
        raise HTTPException(
            status_code=400,
            detail="Esta persona ya está registrada como adoptante",
        )

    # Si quieres forzar una fecha por defecto:
    fecha = data.fecha_registro or date.today()

    adoptante = models.Adoptante(
        id_persona=data.id_persona,
        fecha_registro=fecha,
        estado_adoptante=data.estado_adoptante,
    )
    db.add(adoptante)
    db.commit()
    db.refresh(adoptante)
    return adoptante


@router.put("/{id_persona}", response_model=schemas.AdoptanteRead)
def actualizar_adoptante(
    id_persona: int,
    data: schemas.AdoptanteUpdate,
    db: Session = Depends(get_db),
):
    adoptante = db.query(models.Adoptante).get(id_persona)
    if not adoptante:
        raise HTTPException(status_code=404, detail="Adoptante no encontrado")

    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(adoptante, field, value)

    db.commit()
    db.refresh(adoptante)
    return adoptante


@router.delete("/{id_persona}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_adoptante(id_persona: int, db: Session = Depends(get_db)):
    adoptante = db.query(models.Adoptante).get(id_persona)
    if not adoptante:
        raise HTTPException(status_code=404, detail="Adoptante no encontrado")

    # Nota: aquí solo borramos el rol de adoptante,
    # no borramos a la persona de la tabla personas.
    db.delete(adoptante)
    db.commit()
    return None
