from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/usuarios-sistema",
    tags=["Usuarios del sistema"],
)


@router.get("/", response_model=List[schemas.UsuarioSistemaRead])
def listar_usuarios(
    rol: Optional[str] = Query(None, description="Filtrar por rol_sistema"),
    db: Session = Depends(get_db),
):
    query = db.query(models.UsuarioSistema)
    if rol is not None:
        query = query.filter(models.UsuarioSistema.rol_sistema == rol)
    return query.order_by(models.UsuarioSistema.username).all()


@router.get("/{id_usuario}", response_model=schemas.UsuarioSistemaRead)
def obtener_usuario(id_usuario: int, db: Session = Depends(get_db)):
    usu = db.query(models.UsuarioSistema).get(id_usuario)
    if not usu:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return usu


@router.post("/", response_model=schemas.UsuarioSistemaRead, status_code=status.HTTP_201_CREATED)
def crear_usuario(data: schemas.UsuarioSistemaCreate, db: Session = Depends(get_db)):
    # validar username único
    existe = (
        db.query(models.UsuarioSistema)
        .filter(models.UsuarioSistema.username == data.username)
        .first()
    )
    if existe:
        raise HTTPException(status_code=400, detail="El username ya está en uso")

    # validar persona si se indica
    if data.id_persona is not None:
        persona = db.query(models.Persona).get(data.id_persona)
        if not persona:
            raise HTTPException(status_code=400, detail="Persona vinculada inválida")

    # validar rol simple
    if data.rol_sistema not in ("ADMIN", "OPERADOR", "CONSULTA"):
        raise HTTPException(
            status_code=400,
            detail="rol_sistema debe ser ADMIN, OPERADOR o CONSULTA",
        )

    usu = models.UsuarioSistema(
        username=data.username,
        password_hash=data.password_hash,  # aquí podrías guardar hash real
        rol_sistema=data.rol_sistema,
        id_persona=data.id_persona,
    )
    db.add(usu)
    db.commit()
    db.refresh(usu)
    return usu


@router.put("/{id_usuario}", response_model=schemas.UsuarioSistemaRead)
def actualizar_usuario(
    id_usuario: int,
    data: schemas.UsuarioSistemaUpdate,
    db: Session = Depends(get_db),
):
    usu = db.query(models.UsuarioSistema).get(id_usuario)
    if not usu:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    update_data = data.dict(exclude_unset=True)

    if "username" in update_data and update_data["username"] is not None:
        existe = (
            db.query(models.UsuarioSistema)
            .filter(
                models.UsuarioSistema.username == update_data["username"],
                models.UsuarioSistema.id_usuario != id_usuario,
            )
            .first()
        )
        if existe:
            raise HTTPException(status_code=400, detail="El username ya está en uso")

    if "id_persona" in update_data and update_data["id_persona"] is not None:
        persona = db.query(models.Persona).get(update_data["id_persona"])
        if not persona:
            raise HTTPException(status_code=400, detail="Persona vinculada inválida")

    if "rol_sistema" in update_data and update_data["rol_sistema"] is not None:
        if update_data["rol_sistema"] not in ("ADMIN", "OPERADOR", "CONSULTA"):
            raise HTTPException(
                status_code=400,
                detail="rol_sistema debe ser ADMIN, OPERADOR o CONSULTA",
            )

    for field, value in update_data.items():
        setattr(usu, field, value)

    db.commit()
    db.refresh(usu)
    return usu


@router.delete("/{id_usuario}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_usuario(id_usuario: int, db: Session = Depends(get_db)):
    usu = db.query(models.UsuarioSistema).get(id_usuario)
    if not usu:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    db.delete(usu)
    db.commit()
    return None
