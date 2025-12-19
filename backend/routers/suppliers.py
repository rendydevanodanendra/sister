from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
import schemas
from database import get_db

router = APIRouter(
    prefix="/suppliers",
    tags=["Suppliers"]
)

# ======================================================
# GET ALL SUPPLIERS  ✅ CONTACT PASTI MUNCUL
# ======================================================
@router.get("", response_model=List[schemas.SupplierResponse])
def get_suppliers(db=Depends(get_db)):
    cursor = db.cursor(dictionary=True)
    try:
        cursor.execute(
            "SELECT id, name, contact FROM suppliers ORDER BY id ASC"
        )
        suppliers = cursor.fetchall()

        # 🔒 HARD GUARANTEE
        for s in suppliers:
            s["contact"] = s.get("contact")

        return suppliers
    finally:
        cursor.close()
        db.close()


# ======================================================
# CREATE SUPPLIER
# ======================================================
@router.post(
    "",
    response_model=schemas.SupplierResponse,
    status_code=status.HTTP_201_CREATED
)
def create_supplier(payload: schemas.SupplierCreate, db=Depends(get_db)):
    cursor = db.cursor(dictionary=True)
    try:
        cursor.execute(
            "INSERT INTO suppliers (name, contact) VALUES (%s, %s)",
            (payload.name, payload.contact)
        )
        db.commit()

        return {
            "id": cursor.lastrowid,
            "name": payload.name,
            "contact": payload.contact
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        db.close()


# ======================================================
# UPDATE SUPPLIER
# ======================================================
@router.put("/{id}", response_model=schemas.SupplierResponse)
def update_supplier(id: int, payload: schemas.SupplierCreate, db=Depends(get_db)):
    cursor = db.cursor(dictionary=True)
    try:
        cursor.execute("SELECT id FROM suppliers WHERE id=%s", (id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Supplier tidak ditemukan")

        cursor.execute(
            "UPDATE suppliers SET name=%s, contact=%s WHERE id=%s",
            (payload.name, payload.contact, id)
        )
        db.commit()

        return {
            "id": id,
            "name": payload.name,
            "contact": payload.contact
        }
    finally:
        cursor.close()
        db.close()


# ======================================================
# DELETE SUPPLIER
# ======================================================
@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_supplier(id: int, db=Depends(get_db)):
    cursor = db.cursor()
    try:
        cursor.execute("DELETE FROM suppliers WHERE id=%s", (id,))
        db.commit()
    finally:
        cursor.close()
        db.close()
