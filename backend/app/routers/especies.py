from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/especies",
    tags=["Especies"],
)


@router.get("/", response_model=List[schemas.EspecieRead])
def listar_especies(db: Session = Depends(get_db)):
    return db.query(models.Especie).order_by(models.Especie.nombre).all()


@router.get("/{id_especie}", response_model=schemas.EspecieRead)
def obtener_especie(id_especie: int, db: Session = Depends(get_db)):
    especie = db.query(models.Especie).get(id_especie)
    if not especie:
        raise HTTPException(status_code=404, detail="Especie no encontrada")
    return especie


@router.post("/", response_model=schemas.EspecieRead, status_code=status.HTTP_201_CREATED)
def crear_especie(data: schemas.EspecieCreate, db: Session = Depends(get_db)):
    especie = models.Especie(nombre=data.nombre)
    db.add(especie)
    db.commit()
    db.refresh(especie)
    return especie


@router.put("/{id_especie}", response_model=schemas.EspecieRead)
def actualizar_especie(id_especie: int, data: schemas.EspecieCreate, db: Session = Depends(get_db)):
    especie = db.query(models.Especie).get(id_especie)
    if not especie:
        raise HTTPException(status_code=404, detail="Especie no encontrada")
    especie.nombre = data.nombre
    db.commit()
    db.refresh(especie)
    return especie


@router.delete("/{id_especie}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_especie(id_especie: int, db: Session = Depends(get_db)):
    especie = db.query(models.Especie).get(id_especie)
    if not especie:
        raise HTTPException(status_code=404, detail="Especie no encontrada")
    db.delete(especie)
    db.commit()
    return None
