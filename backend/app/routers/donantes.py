from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/donantes",
    tags=["Donantes"],
)


@router.get("/", response_model=List[schemas.DonanteRead])
def listar_donantes(db: Session = Depends(get_db)):
    return db.query(models.Donante).order_by(models.Donante.id_persona).all()


@router.get("/{id_persona}", response_model=schemas.DonanteRead)
def obtener_donante(id_persona: int, db: Session = Depends(get_db)):
    don = db.query(models.Donante).get(id_persona)
    if not don:
        raise HTTPException(status_code=404, detail="Donante no encontrado")
    return don


@router.post("/", response_model=schemas.DonanteRead, status_code=status.HTTP_201_CREATED)
def crear_donante(data: schemas.DonanteCreate, db: Session = Depends(get_db)):
    persona = db.query(models.Persona).get(data.id_persona)
    if not persona:
        raise HTTPException(status_code=400, detail="Persona inválida")

    existe = db.query(models.Donante).get(data.id_persona)
    if existe:
        raise HTTPException(status_code=400, detail="La persona ya es donante")

    don = models.Donante(
        id_persona=data.id_persona,
        tipo_donante=data.tipo_donante,
        frecuencia=data.frecuencia,
    )
    db.add(don)
    db.commit()
    db.refresh(don)
    return don


@router.put("/{id_persona}", response_model=schemas.DonanteRead)
def actualizar_donante(
    id_persona: int,
    data: schemas.DonanteUpdate,
    db: Session = Depends(get_db),
):
    don = db.query(models.Donante).get(id_persona)
    if not don:
        raise HTTPException(status_code=404, detail="Donante no encontrado")

    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(don, field, value)

    db.commit()
    db.refresh(don)
    return don


@router.delete("/{id_persona}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_donante(id_persona: int, db: Session = Depends(get_db)):
    don = db.query(models.Donante).get(id_persona)
    if not don:
        raise HTTPException(status_code=404, detail="Donante no encontrado")

    db.delete(don)
    db.commit()
    return None
