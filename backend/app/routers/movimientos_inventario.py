from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/movimientos-inventario",
    tags=["Movimientos de inventario"],
)


@router.get("/", response_model=List[schemas.MovimientoInventarioRead])
def listar_movimientos(
    id_item: Optional[int] = Query(None, description="Filtrar por id_item"),
    tipo: Optional[str] = Query(None, description="Filtrar por tipo ENTRADA/SALIDA"),
    db: Session = Depends(get_db),
):
    query = db.query(models.MovimientoInventario)

    if id_item is not None:
        query = query.filter(models.MovimientoInventario.id_item == id_item)
    if tipo is not None:
        query = query.filter(models.MovimientoInventario.tipo == tipo)

    return query.order_by(
        models.MovimientoInventario.fecha.desc(),
        models.MovimientoInventario.id_mov.desc(),
    ).all()


@router.get("/{id_mov}", response_model=schemas.MovimientoInventarioRead)
def obtener_movimiento(id_mov: int, db: Session = Depends(get_db)):
    mov = db.query(models.MovimientoInventario).get(id_mov)
    if not mov:
        raise HTTPException(status_code=404, detail="Movimiento no encontrado")
    return mov


@router.post("/", response_model=schemas.MovimientoInventarioRead, status_code=status.HTTP_201_CREATED)
def crear_movimiento(
    data: schemas.MovimientoInventarioCreate,
    db: Session = Depends(get_db),
):
    # Validar item
    item = db.query(models.Inventario).get(data.id_item)
    if not item:
        raise HTTPException(status_code=400, detail="Item de inventario inválido")

    # 👇 NUEVO: validar voluntario
    voluntario = db.query(models.Voluntario).get(data.id_voluntario)
    if not voluntario:
        raise HTTPException(status_code=400, detail="Voluntario inválido")

    tipo = data.tipo.upper()
    if tipo not in ("ENTRADA", "SALIDA"):
        raise HTTPException(status_code=400, detail="Tipo debe ser ENTRADA o SALIDA")

    if data.cantidad <= 0:
        raise HTTPException(status_code=400, detail="La cantidad debe ser > 0")

    # Calcular nuevo stock
    stock_actual = float(item.stock_actual)
    cantidad = float(data.cantidad)

    if tipo == "ENTRADA":
        nuevo_stock = stock_actual + cantidad
    else:  # SALIDA
        nuevo_stock = stock_actual - cantidad
        if nuevo_stock < 0:
            raise HTTPException(
                status_code=400,
                detail="La salida genera stock negativo",
            )

    # Crear movimiento
    mov = models.MovimientoInventario(
        id_item=data.id_item,
        fecha=datetime.now(),
        tipo=tipo,
        cantidad=data.cantidad,
        referencia=data.referencia,
        id_voluntario=data.id_voluntario,  # 👈 AQUÍ SE USA
    )
    item.stock_actual = nuevo_stock

    db.add(mov)
    db.add(item)
    db.commit()
    db.refresh(mov)
    return mov



@router.put("/{id_mov}", response_model=schemas.MovimientoInventarioRead)
def actualizar_movimiento(
    id_mov: int,
    data: schemas.MovimientoInventarioUpdate,
    db: Session = Depends(get_db),
):
    mov = db.query(models.MovimientoInventario).get(id_mov)
    if not mov:
        raise HTTPException(status_code=404, detail="Movimiento no encontrado")

    # Para no complicar stock, sólo permitimos cambiar referencia
    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(mov, field, value)

    db.commit()
    db.refresh(mov)
    return mov


@router.delete("/{id_mov}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_movimiento(id_mov: int, db: Session = Depends(get_db)):
    mov = db.query(models.MovimientoInventario).get(id_mov)
    if not mov:
        raise HTTPException(status_code=404, detail="Movimiento no encontrado")

    item = mov.item
    stock_actual = float(item.stock_actual)
    cantidad = float(mov.cantidad)

    # Revertir efecto en stock
    if mov.tipo == "ENTRADA":
        nuevo_stock = stock_actual - cantidad
        if nuevo_stock < 0:
            nuevo_stock = 0.0  # o lanzar error si quieres ser estricto
    else:  # SALIDA
        nuevo_stock = stock_actual + cantidad

    item.stock_actual = nuevo_stock
    db.add(item)

    db.delete(mov)
    db.commit()
    return None
