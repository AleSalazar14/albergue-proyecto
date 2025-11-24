from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/seguimientos-adopcion",
    tags=["Seguimientos de adopción"],
)


@router.get("/", response_model=List[schemas.SeguimientoAdopcionRead])
def listar_seguimientos(
    id_adopcion: Optional[int] = Query(None),
    id_persona_responsable: Optional[int] = Query(None),
    tipo: Optional[str] = Query(None),
    desde: Optional[date] = Query(None),
    hasta: Optional[date] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(models.SeguimientoAdopcion)

    if id_adopcion is not None:
        query = query.filter(models.SeguimientoAdopcion.id_adopcion == id_adopcion)

    if id_persona_responsable is not None:
        query = query.filter(models.SeguimientoAdopcion.id_persona_responsable == id_persona_responsable)

    if tipo is not None:
        query = query.filter(models.SeguimientoAdopcion.tipo == tipo)

    if desde is not None:
        query = query.filter(models.SeguimientoAdopcion.fecha_seguimiento >= desde)

    if hasta is not None:
        query = query.filter(models.SeguimientoAdopcion.fecha_seguimiento <= hasta)

    return query.order_by(
        models.SeguimientoAdopcion.fecha_seguimiento.desc(),
        models.SeguimientoAdopcion.id_seguimiento.desc()
    ).all()


@router.get("/{id_seguimiento}", response_model=schemas.SeguimientoAdopcionRead)
def obtener_seguimiento(id_seguimiento: int, db: Session = Depends(get_db)):
    seg = db.query(models.SeguimientoAdopcion).get(id_seguimiento)
    if not seg:
        raise HTTPException(status_code=404, detail="Seguimiento no encontrado")
    return seg


@router.post("/", response_model=schemas.SeguimientoAdopcionRead, status_code=status.HTTP_201_CREATED)
def crear_seguimiento(data: schemas.SeguimientoAdopcionCreate, db: Session = Depends(get_db)):
    adop = db.query(models.Adopcion).get(data.id_adopcion)
    if not adop:
        raise HTTPException(status_code=400, detail="Adopción inválida")

    if data.id_persona_responsable is not None:
        perso = db.query(models.Persona).get(data.id_persona_responsable)
        if not perso:
            raise HTTPException(status_code=400, detail="Persona responsable inválida")

    fecha = data.fecha_seguimiento or date.today()

    seg = models.SeguimientoAdopcion(
        id_adopcion=data.id_adopcion,
        fecha_seguimiento=fecha,
        tipo=data.tipo,
        observaciones=data.observaciones,
        estado_mascota=data.estado_mascota,
        id_persona_responsable=data.id_persona_responsable,
    )

    db.add(seg)
    db.commit()
    db.refresh(seg)
    return seg


@router.put("/{id_seguimiento}", response_model=schemas.SeguimientoAdopcionRead)
def actualizar_seguimiento(
    id_seguimiento: int,
    data: schemas.SeguimientoAdopcionUpdate,
    db: Session = Depends(get_db),
):
    seg = db.query(models.SeguimientoAdopcion).get(id_seguimiento)
    if not seg:
        raise HTTPException(status_code=404, detail="Seguimiento no encontrado")

    update_data = data.dict(exclude_unset=True)

    if "id_persona_responsable" in update_data and update_data["id_persona_responsable"] is not None:
        perso = db.query(models.Persona).get(update_data["id_persona_responsable"])
        if not perso:
            raise HTTPException(status_code=400, detail="Persona responsable inválida")

    for field, value in update_data.items():
        setattr(seg, field, value)

    db.commit()
    db.refresh(seg)
    return seg


@router.delete("/{id_seguimiento}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_seguimiento(id_seguimiento: int, db: Session = Depends(get_db)):
    seg = db.query(models.SeguimientoAdopcion).get(id_seguimiento)
    if not seg:
        raise HTTPException(status_code=404, detail="Seguimiento no encontrado")

    db.delete(seg)
    db.commit()
    return None
