from datetime import date
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/voluntarios",
    tags=["Voluntarios"],
)


@router.get("/", response_model=List[schemas.VoluntarioRead])
def listar_voluntarios(db: Session = Depends(get_db)):
    return db.query(models.Voluntario).order_by(models.Voluntario.id_persona).all()


@router.get("/{id_persona}", response_model=schemas.VoluntarioRead)
def obtener_voluntario(id_persona: int, db: Session = Depends(get_db)):
    vol = db.query(models.Voluntario).get(id_persona)
    if not vol:
        raise HTTPException(status_code=404, detail="Voluntario no encontrado")
    return vol


@router.post("/", response_model=schemas.VoluntarioRead, status_code=status.HTTP_201_CREATED)
def crear_voluntario(data: schemas.VoluntarioCreate, db: Session = Depends(get_db)):
    persona = db.query(models.Persona).get(data.id_persona)
    if not persona:
        raise HTTPException(status_code=400, detail="Persona inválida")

    existe = db.query(models.Voluntario).get(data.id_persona)
    if existe:
        raise HTTPException(status_code=400, detail="La persona ya es voluntaria")

    fecha = data.fecha_ingreso or date.today()

    vol = models.Voluntario(
        id_persona=data.id_persona,
        fecha_ingreso=fecha,
        area_apoyo=data.area_apoyo,
    )
    db.add(vol)
    db.commit()
    db.refresh(vol)
    return vol


@router.put("/{id_persona}", response_model=schemas.VoluntarioRead)
def actualizar_voluntario(
    id_persona: int,
    data: schemas.VoluntarioUpdate,
    db: Session = Depends(get_db),
):
    vol = db.query(models.Voluntario).get(id_persona)
    if not vol:
        raise HTTPException(status_code=404, detail="Voluntario no encontrado")

    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(vol, field, value)

    db.commit()
    db.refresh(vol)
    return vol


@router.delete("/{id_persona}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_voluntario(id_persona: int, db: Session = Depends(get_db)):
    vol = db.query(models.Voluntario).get(id_persona)
    if not vol:
        raise HTTPException(status_code=404, detail="Voluntario no encontrado")

    db.delete(vol)
    db.commit()
    return None
