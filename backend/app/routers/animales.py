from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/animales",
    tags=["Animales"]
)


@router.get("/", response_model=List[schemas.AnimalRead])
def listar_animales(
    especie: Optional[int] = Query(None, description="Filtrar por id_especie"),
    raza: Optional[int] = Query(None, description="Filtrar por id_raza"),
    estado: Optional[str] = Query(None, description="Filtrar por estado"),
    db: Session = Depends(get_db)
):
    query = db.query(models.Animal)

    if especie is not None:
        query = query.filter(models.Animal.id_especie == especie)
    if raza is not None:
        query = query.filter(models.Animal.id_raza == raza)
    if estado is not None:
        query = query.filter(models.Animal.estado == estado)

    return query.order_by(models.Animal.id_animal).all()


@router.get("/{id_animal}", response_model=schemas.AnimalRead)
def obtener_animal(id_animal: int, db: Session = Depends(get_db)):
    animal = db.query(models.Animal).get(id_animal)
    if not animal:
        raise HTTPException(status_code=404, detail="Animal no encontrado")
    return animal


@router.post("/", response_model=schemas.AnimalRead, status_code=status.HTTP_201_CREATED)
def crear_animal(data: schemas.AnimalCreate, db: Session = Depends(get_db)):
    # Validar especie
    especie = db.query(models.Especie).get(data.id_especie)
    if not especie:
        raise HTTPException(status_code=400, detail="Especie inválida")

    # Validar raza si se proporciona
    if data.id_raza is not None:
        raza = db.query(models.Raza).get(data.id_raza)
        if not raza:
            raise HTTPException(status_code=400, detail="Raza inválida")

        # Validar que la raza pertenece a la especie
        if raza.id_especie != data.id_especie:
            raise HTTPException(
                status_code=400,
                detail="La raza no pertenece a la especie indicada"
            )

    animal = models.Animal(**data.dict())
    db.add(animal)
    db.commit()
    db.refresh(animal)
    return animal


@router.put("/{id_animal}", response_model=schemas.AnimalRead)
def actualizar_animal(
    id_animal: int,
    data: schemas.AnimalUpdate,
    db: Session = Depends(get_db)
):
    animal = db.query(models.Animal).get(id_animal)
    if not animal:
        raise HTTPException(status_code=404, detail="Animal no encontrado")

    update_data = data.dict(exclude_unset=True)

    # Validar cambios de especie
    if "id_especie" in update_data:
        nueva_especie = db.query(models.Especie).get(update_data["id_especie"])
        if not nueva_especie:
            raise HTTPException(status_code=400, detail="Nueva especie inválida")

    # Validar cambios de raza
    if "id_raza" in update_data:
        nueva_raza = db.query(models.Raza).get(update_data["id_raza"])
        if nueva_raza and "id_especie" in update_data:
            if nueva_raza.id_especie != update_data["id_especie"]:
                raise HTTPException(
                    status_code=400,
                    detail="La raza no coincide con la especie seleccionada"
                )

    for field, value in update_data.items():
        setattr(animal, field, value)

    db.commit()
    db.refresh(animal)
    return animal


@router.delete("/{id_animal}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_animal(id_animal: int, db: Session = Depends(get_db)):
    animal = db.query(models.Animal).get(id_animal)
    if not animal:
        raise HTTPException(status_code=404, detail="Animal no encontrado")

    db.delete(animal)
    db.commit()
    return None
