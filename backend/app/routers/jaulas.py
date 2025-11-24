from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/jaulas",
    tags=["Jaulas"],
)


@router.get("/", response_model=List[schemas.JaulaRead])
def listar_jaulas(
    capacidad_min: Optional[int] = Query(
        None, description="Filtrar jaulas con capacidad >= capacidad_min"
    ),
    db: Session = Depends(get_db),
):
    query = db.query(models.Jaula)

    if capacidad_min is not None:
        query = query.filter(models.Jaula.capacidad >= capacidad_min)

    return query.order_by(models.Jaula.codigo).all()


@router.get("/{id_jaula}", response_model=schemas.JaulaRead)
def obtener_jaula(id_jaula: int, db: Session = Depends(get_db)):
    jaula = db.query(models.Jaula).get(id_jaula)
    if not jaula:
        raise HTTPException(status_code=404, detail="Jaula no encontrada")
    return jaula


@router.post("/", response_model=schemas.JaulaRead, status_code=status.HTTP_201_CREATED)
def crear_jaula(data: schemas.JaulaCreate, db: Session = Depends(get_db)):
    # Verificar código único
    existente = (
        db.query(models.Jaula)
        .filter(models.Jaula.codigo == data.codigo)
        .first()
    )
    if existente:
        raise HTTPException(
            status_code=400,
            detail="Ya existe una jaula con ese código",
        )

    if data.capacidad <= 0:
        raise HTTPException(
            status_code=400,
            detail="La capacidad debe ser mayor a 0",
        )

    jaula = models.Jaula(
        codigo=data.codigo,
        capacidad=data.capacidad,
        ubicacion=data.ubicacion,
    )
    db.add(jaula)
    db.commit()
    db.refresh(jaula)
    return jaula


@router.put("/{id_jaula}", response_model=schemas.JaulaRead)
def actualizar_jaula(
    id_jaula: int,
    data: schemas.JaulaUpdate,
    db: Session = Depends(get_db),
):
    jaula = db.query(models.Jaula).get(id_jaula)
    if not jaula:
        raise HTTPException(status_code=404, detail="Jaula no encontrada")

    update_data = data.dict(exclude_unset=True)

    # Si se cambia el código, verificar que no se repita
    if "codigo" in update_data and update_data["codigo"] is not None:
        existe_codigo = (
            db.query(models.Jaula)
            .filter(
                models.Jaula.codigo == update_data["codigo"],
                models.Jaula.id_jaula != id_jaula,
            )
            .first()
        )
        if existe_codigo:
            raise HTTPException(
                status_code=400,
                detail="Ya existe otra jaula con ese código",
            )

    # Validar capacidad si se modifica
    if "capacidad" in update_data and update_data["capacidad"] is not None:
        if update_data["capacidad"] <= 0:
            raise HTTPException(
                status_code=400,
                detail="La capacidad debe ser mayor a 0",
            )

    for field, value in update_data.items():
        setattr(jaula, field, value)

    db.commit()
    db.refresh(jaula)
    return jaula


@router.delete("/{id_jaula}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_jaula(id_jaula: int, db: Session = Depends(get_db)):
    jaula = db.query(models.Jaula).get(id_jaula)
    if not jaula:
        raise HTTPException(status_code=404, detail="Jaula no encontrada")

    # Verificar si tiene ingresos asociados
    tiene_ingresos = (
        db.query(models.Ingreso)
        .filter(models.Ingreso.id_jaula == id_jaula)
        .first()
    )
    if tiene_ingresos:
        raise HTTPException(
            status_code=400,
            detail="No se puede eliminar una jaula que tiene ingresos asociados",
        )

    db.delete(jaula)
    db.commit()
    return None
