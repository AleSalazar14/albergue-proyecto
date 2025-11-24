from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/adopciones",
    tags=["Adopciones"],
)


@router.get("/", response_model=List[schemas.AdopcionRead])
def listar_adopciones(
    id_animal: Optional[int] = Query(None, description="Filtrar por id_animal"),
    id_persona: Optional[int] = Query(None, description="Filtrar por id_persona"),
    estado: Optional[str] = Query(None, description="Filtrar por estado"),
    desde: Optional[date] = Query(None, description="Fecha adopción desde"),
    hasta: Optional[date] = Query(None, description="Fecha adopción hasta"),
    db: Session = Depends(get_db),
):
    query = db.query(models.Adopcion)

    if id_animal is not None:
        query = query.filter(models.Adopcion.id_animal == id_animal)
    if id_persona is not None:
        query = query.filter(models.Adopcion.id_persona == id_persona)
    if estado is not None:
        query = query.filter(models.Adopcion.estado == estado)
    if desde is not None:
        query = query.filter(models.Adopcion.fecha_adopcion >= desde)
    if hasta is not None:
        query = query.filter(models.Adopcion.fecha_adopcion <= hasta)

    return query.order_by(models.Adopcion.fecha_adopcion.desc()).all()


@router.get("/{id_adopcion}", response_model=schemas.AdopcionRead)
def obtener_adopcion(id_adopcion: int, db: Session = Depends(get_db)):
    adopcion = db.query(models.Adopcion).get(id_adopcion)
    if not adopcion:
        raise HTTPException(status_code=404, detail="Adopción no encontrada")
    return adopcion


@router.post("/", response_model=schemas.AdopcionRead, status_code=status.HTTP_201_CREATED)
def crear_adopcion(data: schemas.AdopcionCreate, db: Session = Depends(get_db)):
    # Validar animal
    animal = db.query(models.Animal).get(data.id_animal)
    if not animal:
        raise HTTPException(status_code=400, detail="Animal inválido")

    # Validar persona (adoptante)
    persona = db.query(models.Persona).get(data.id_persona)
    if not persona:
        raise HTTPException(status_code=400, detail="Persona adoptante inválida")

    # Verificar que el animal no tenga ya adopción (unique id_animal)
    adop_existente = (
        db.query(models.Adopcion)
        .filter(models.Adopcion.id_animal == data.id_animal)
        .first()
    )
    if adop_existente:
        raise HTTPException(
            status_code=400,
            detail="El animal ya tiene una adopción registrada",
        )

    fecha_adop = data.fecha_adopcion or date.today()

    adopcion = models.Adopcion(
        id_animal=data.id_animal,
        id_persona=data.id_persona,
        fecha_adopcion=fecha_adop,
        cuota_bs=data.cuota_bs,
        estado=data.estado,
    )
    db.add(adopcion)

    # Actualizar estado del animal si la adopción está completada
    if data.estado == "COMPLETADA":
        animal.estado = "ADOPTADO"
        db.add(animal)

    db.commit()
    db.refresh(adopcion)
    return adopcion


@router.put("/{id_adopcion}", response_model=schemas.AdopcionRead)
def actualizar_adopcion(
    id_adopcion: int,
    data: schemas.AdopcionUpdate,
    db: Session = Depends(get_db),
):
    adopcion = db.query(models.Adopcion).get(id_adopcion)
    if not adopcion:
        raise HTTPException(status_code=404, detail="Adopción no encontrada")

    animal = adopcion.animal

    update_data = data.dict(exclude_unset=True)

    # Si se cambia de persona, validar
    if "id_persona" in update_data and update_data["id_persona"] is not None:
        persona = db.query(models.Persona).get(update_data["id_persona"])
        if not persona:
            raise HTTPException(status_code=400, detail="Nueva persona inválida")

    for field, value in update_data.items():
        setattr(adopcion, field, value)

    # Ajustar estado del animal según estado de adopción
    if "estado" in update_data:
        nuevo_estado = update_data["estado"]
        if nuevo_estado == "COMPLETADA":
            animal.estado = "ADOPTADO"
        elif nuevo_estado == "CANCELADA":
            animal.estado = "EN_ALBERGUE"
        db.add(animal)

    db.commit()
    db.refresh(adopcion)
    return adopcion


@router.delete("/{id_adopcion}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_adopcion(id_adopcion: int, db: Session = Depends(get_db)):
    adopcion = db.query(models.Adopcion).get(id_adopcion)
    if not adopcion:
        raise HTTPException(status_code=404, detail="Adopción no encontrada")

    animal = adopcion.animal

    # Si borramos la adopción, devolvemos el estado del animal al albergue
    animal.estado = "EN_ALBERGUE"
    db.add(animal)

    db.delete(adopcion)
    db.commit()
    return None
