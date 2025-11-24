from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/atenciones-medicas",
    tags=["Atenciones médicas"],
)


@router.get("/", response_model=List[schemas.AtencionMedicaRead])
def listar_atenciones(
    id_animal: Optional[int] = Query(None, description="Filtrar por id_animal"),
    tipo: Optional[str] = Query(None, description="Filtrar por tipo de atención"),
    desde: Optional[date] = Query(None, description="Fecha desde"),
    hasta: Optional[date] = Query(None, description="Fecha hasta"),
    db: Session = Depends(get_db),
):
    query = db.query(models.AtencionMedica)

    if id_animal is not None:
        query = query.filter(models.AtencionMedica.id_animal == id_animal)
    if tipo is not None:
        query = query.filter(models.AtencionMedica.tipo == tipo)
    if desde is not None:
        query = query.filter(models.AtencionMedica.fecha >= desde)
    if hasta is not None:
        query = query.filter(models.AtencionMedica.fecha <= hasta)

    return query.order_by(
        models.AtencionMedica.fecha.desc(),
        models.AtencionMedica.id_atencion.desc(),
    ).all()


@router.get("/{id_atencion}", response_model=schemas.AtencionMedicaRead)
def obtener_atencion(id_atencion: int, db: Session = Depends(get_db)):
    atencion = db.query(models.AtencionMedica).get(id_atencion)
    if not atencion:
        raise HTTPException(status_code=404, detail="Atención no encontrada")
    return atencion


@router.post("/", response_model=schemas.AtencionMedicaRead, status_code=status.HTTP_201_CREATED)
def crear_atencion(
    data: schemas.AtencionMedicaCreate,
    db: Session = Depends(get_db),
):
    # Validar animal
    animal = db.query(models.Animal).get(data.id_animal)
    if not animal:
        raise HTTPException(status_code=400, detail="Animal inválido")

    fecha = data.fecha or date.today()

    atencion = models.AtencionMedica(
        id_animal=data.id_animal,
        fecha=fecha,
        tipo=data.tipo,
        descripcion=data.descripcion,
        costo_bs=data.costo_bs,
    )
    db.add(atencion)
    db.commit()
    db.refresh(atencion)
    return atencion


@router.put("/{id_atencion}", response_model=schemas.AtencionMedicaRead)
def actualizar_atencion(
    id_atencion: int,
    data: schemas.AtencionMedicaUpdate,
    db: Session = Depends(get_db),
):
    atencion = db.query(models.AtencionMedica).get(id_atencion)
    if not atencion:
        raise HTTPException(status_code=404, detail="Atención no encontrada")

    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(atencion, field, value)

    db.commit()
    db.refresh(atencion)
    return atencion


@router.delete("/{id_atencion}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_atencion(id_atencion: int, db: Session = Depends(get_db)):
    atencion = db.query(models.AtencionMedica).get(id_atencion)
    if not atencion:
        raise HTTPException(status_code=404, detail="Atención no encontrada")

    db.delete(atencion)
    db.commit()
    return None
