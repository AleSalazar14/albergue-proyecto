from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/ingresos",
    tags=["Ingresos"],
)


@router.get("/", response_model=List[schemas.IngresoRead])
def listar_ingresos(
    id_animal: Optional[int] = Query(None, description="Filtrar por id_animal"),
    id_jaula: Optional[int] = Query(None, description="Filtrar por id_jaula"),
    desde: Optional[date] = Query(None, description="Fecha ingreso desde"),
    hasta: Optional[date] = Query(None, description="Fecha ingreso hasta"),
    db: Session = Depends(get_db),
):
    query = db.query(models.Ingreso)

    if id_animal is not None:
        query = query.filter(models.Ingreso.id_animal == id_animal)
    if id_jaula is not None:
        query = query.filter(models.Ingreso.id_jaula == id_jaula)
    if desde is not None:
        query = query.filter(models.Ingreso.fecha_ingreso >= desde)
    if hasta is not None:
        query = query.filter(models.Ingreso.fecha_ingreso <= hasta)

    return query.order_by(models.Ingreso.fecha_ingreso.desc()).all()


@router.get("/{id_ingreso}", response_model=schemas.IngresoRead)
def obtener_ingreso(id_ingreso: int, db: Session = Depends(get_db)):
    ingreso = db.query(models.Ingreso).get(id_ingreso)
    if not ingreso:
        raise HTTPException(status_code=404, detail="Ingreso no encontrado")
    return ingreso


@router.post("/", response_model=schemas.IngresoRead, status_code=status.HTTP_201_CREATED)
def crear_ingreso(data: schemas.IngresoCreate, db: Session = Depends(get_db)):
    # Validar que el animal exista
    animal = db.query(models.Animal).get(data.id_animal)
    if not animal:
        raise HTTPException(status_code=400, detail="Animal inválido")

    # Verificar que no tenga ya un ingreso (por la UNIQUE id_animal)
    ingreso_existente = (
        db.query(models.Ingreso)
        .filter(models.Ingreso.id_animal == data.id_animal)
        .first()
    )
    if ingreso_existente:
        raise HTTPException(
            status_code=400,
            detail="El animal ya tiene un ingreso registrado",
        )

    # Si no se envía fecha, usar hoy
    fecha_ingreso = data.fecha_ingreso or date.today()

    ingreso = models.Ingreso(
        id_animal=data.id_animal,
        fecha_ingreso=fecha_ingreso,
        motivo=data.motivo,
        id_jaula=data.id_jaula,
        observaciones=data.observaciones,
    )
    db.add(ingreso)
    db.commit()
    db.refresh(ingreso)
    return ingreso


@router.put("/{id_ingreso}", response_model=schemas.IngresoRead)
def actualizar_ingreso(
    id_ingreso: int,
    data: schemas.IngresoUpdate,
    db: Session = Depends(get_db),
):
    ingreso = db.query(models.Ingreso).get(id_ingreso)
    if not ingreso:
        raise HTTPException(status_code=404, detail="Ingreso no encontrado")

    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(ingreso, field, value)

    db.commit()
    db.refresh(ingreso)
    return ingreso


@router.delete("/{id_ingreso}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_ingreso(id_ingreso: int, db: Session = Depends(get_db)):
    ingreso = db.query(models.Ingreso).get(id_ingreso)
    if not ingreso:
        raise HTTPException(status_code=404, detail="Ingreso no encontrado")

    db.delete(ingreso)
    db.commit()
    return None
