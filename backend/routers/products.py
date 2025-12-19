from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
import database, schemas, security

router = APIRouter(tags=["Products"])

# 1. AMBIL SEMUA PRODUK (Bisa diakses Admin & Kasir)
@router.get("/products", response_model=List[schemas.ProductBase])
def get_products(user: dict = Depends(security.get_current_user)):
    conn = database.get_db()
    cursor = conn.cursor(dictionary=True)
    query = """
        SELECT p.id, p.name, p.price, p.stock, s.name as supplier_name 
        FROM products p 
        LEFT JOIN suppliers s ON p.supplier_id = s.id
        ORDER BY p.name ASC
    """
    cursor.execute(query)
    results = cursor.fetchall()
    conn.close()
    return results

# 2. TAMBAH PRODUK (Khusus Admin)
@router.post("/products")
def create_product(product: schemas.ProductCreate, user: dict = Depends(security.admin_only)):
    conn = database.get_db()
    cursor = conn.cursor()
    try:
        sql = "INSERT INTO products (name, price, stock, supplier_id) VALUES (%s, %s, %s, %s)"
        cursor.execute(sql, (product.name, product.price, product.stock, product.supplier_id))
        conn.commit()
        return {"status": "success", "message": "Produk berhasil ditambahkan"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

# 3. UPDATE PRODUK (Khusus Admin)
@router.put("/products/{product_id}")
def update_product(product_id: int, product: schemas.ProductCreate, user: dict = Depends(security.admin_only)):
    conn = database.get_db()
    cursor = conn.cursor()
    try:
        # Cek apakah produk ada
        cursor.execute("SELECT id FROM products WHERE id = %s", (product_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Produk tidak ditemukan")

        sql = """
            UPDATE products 
            SET name = %s, price = %s, stock = %s, supplier_id = %s 
            WHERE id = %s
        """
        cursor.execute(sql, (product.name, product.price, product.stock, product.supplier_id, product_id))
        conn.commit()
        return {"status": "success", "message": "Produk berhasil diupdate"}
    except HTTPException as e:
        raise e
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

# 4. DELETE PRODUK (Khusus Admin)
@router.delete("/products/{product_id}")
def delete_product(product_id: int, user: dict = Depends(security.admin_only)):
    conn = database.get_db()
    cursor = conn.cursor()
    try:
        # Cek apakah produk ada
        cursor.execute("SELECT id FROM products WHERE id = %s", (product_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Produk tidak ditemukan")

        cursor.execute("DELETE FROM products WHERE id = %s", (product_id,))
        conn.commit()
        return {"status": "success", "message": "Produk berhasil dihapus"}
    except HTTPException as e:
        raise e
    except Exception as e:
        conn.rollback()
        # Biasanya error ini muncul jika produk sudah pernah dipakai transaksi (Foreign Key Constraint)
        raise HTTPException(status_code=400, detail="Gagal hapus. Produk mungkin sudah ada di riwayat transaksi.")
    finally:
        conn.close()

# 5. AMBIL LIST SUPPLIER (Untuk Dropdown di Form Admin)
@router.get("/suppliers")
def get_suppliers(user: dict = Depends(security.admin_only)):
    conn = database.get_db()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT id, name FROM suppliers")
    results = cursor.fetchall()
    conn.close()
    return results