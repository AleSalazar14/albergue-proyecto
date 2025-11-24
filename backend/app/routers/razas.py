from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/razas",
    tags=["Razas"],
)


@router.get("/", response_model=List[schemas.RazaRead])
def listar_razas(
    id_especie: Optional[int] = Query(
        None, description="Filtrar razas por id_especie"
    ),
    db: Session = Depends(get_db),
):
    query = db.query(models.Raza)
    if id_especie is not None:
        query = query.filter(models.Raza.id_especie == id_especie)
    razas = query.order_by(models.Raza.nombre).all()
    return razas


@router.get("/{id_raza}", response_model=schemas.RazaRead)
def obtener_raza(id_raza: int, db: Session = Depends(get_db)):
    raza = db.query(models.Raza).get(id_raza)
    if not raza:
        raise HTTPException(status_code=404, detail="Raza no encontrada")
    return raza


@router.post("/", response_model=schemas.RazaRead, status_code=status.HTTP_201_CREATED)
def crear_raza(data: schemas.RazaCreate, db: Session = Depends(get_db)):
    # Verificar que la especie exista
    especie = db.query(models.Especie).get(data.id_especie)
    if not especie:
        raise HTTPException(status_code=400, detail="Especie no válida")

    raza = models.Raza(
        nombre=data.nombre,
        id_especie=data.id_especie,
    )
    db.add(raza)
    db.commit()
    db.refresh(raza)
    return raza


@router.put("/{id_raza}", response_model=schemas.RazaRead)
def actualizar_raza(
    id_raza: int,
    data: schemas.RazaUpdate,
    db: Session = Depends(get_db),
):
    raza = db.query(models.Raza).get(id_raza)
    if not raza:
        raise HTTPException(status_code=404, detail="Raza no encontrada")

    update_data = data.dict(exclude_unset=True)

    # Si se intenta cambiar de especie, verificar que exista
    if "id_especie" in update_data and update_data["id_especie"] is not None:
        especie = db.query(models.Especie).get(update_data["id_especie"])
        if not especie:
            raise HTTPException(status_code=400, detail="Nueva especie no válida")

    for field, value in update_data.items():
        setattr(raza, field, value)

    db.commit()
    db.refresh(raza)
    return raza


@router.delete("/{id_raza}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_raza(id_raza: int, db: Session = Depends(get_db)):
    raza = db.query(models.Raza).get(id_raza)
    if not raza:
        raise HTTPException(status_code=404, detail="Raza no encontrada")

    db.delete(raza)
    db.commit()
    return None
