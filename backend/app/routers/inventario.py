from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

router = APIRouter(
    prefix="/api/inventario",
    tags=["Inventario"],
)


@router.get("/", response_model=List[schemas.InventarioRead])
def listar_items(
    categoria: Optional[str] = Query(None, description="Filtrar por categoría"),
    bajo_stock: Optional[bool] = Query(
        None, description="Solo items con stock_actual < stock_minimo"
    ),
    db: Session = Depends(get_db),
):
    query = db.query(models.Inventario)

    if categoria is not None:
        query = query.filter(models.Inventario.categoria == categoria)

    if bajo_stock:
        query = query.filter(models.Inventario.stock_actual < models.Inventario.stock_minimo)

    return query.order_by(models.Inventario.nombre).all()


@router.get("/{id_item}", response_model=schemas.InventarioRead)
def obtener_item(id_item: int, db: Session = Depends(get_db)):
    item = db.query(models.Inventario).get(id_item)
    if not item:
        raise HTTPException(status_code=404, detail="Item de inventario no encontrado")
    return item


@router.post("/", response_model=schemas.InventarioRead, status_code=status.HTTP_201_CREATED)
def crear_item(data: schemas.InventarioCreate, db: Session = Depends(get_db)):
    item = models.Inventario(
        nombre=data.nombre,
        categoria=data.categoria,
        unidad=data.unidad,
        stock_actual=data.stock_actual,
        stock_minimo=data.stock_minimo,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/{id_item}", response_model=schemas.InventarioRead)
def actualizar_item(
    id_item: int,
    data: schemas.InventarioUpdate,
    db: Session = Depends(get_db),
):
    item = db.query(models.Inventario).get(id_item)
    if not item:
        raise HTTPException(status_code=404, detail="Item de inventario no encontrado")

    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)
    return item


@router.delete("/{id_item}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_item(id_item: int, db: Session = Depends(get_db)):
    item = db.query(models.Inventario).get(id_item)
    if not item:
        raise HTTPException(status_code=404, detail="Item de inventario no encontrado")

    # Evitar borrar si tiene movimientos
    tiene_movimientos = (
        db.query(models.MovimientoInventario)
        .filter(models.MovimientoInventario.id_item == id_item)
        .first()
    )
    if tiene_movimientos:
        raise HTTPException(
            status_code=400,
            detail="No se puede eliminar un item con movimientos registrados",
        )

    db.delete(item)
    db.commit()
    return None
