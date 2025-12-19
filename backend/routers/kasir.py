from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
import database, schemas, security

router = APIRouter(
    prefix="/kasir",
    tags=["Kasir"]
)

# =====================================================
# 🔹 GET PRODUK (Untuk Katalog di Dashboard Kasir)
# =====================================================
@router.get("/products")
def get_products_kasir():
    conn = database.get_db()
    cursor = conn.cursor(dictionary=True)
    try:
        # Menampilkan produk yang stoknya > 0 (opsional, bisa disesuaikan)
        cursor.execute("SELECT id, name, price, stock FROM products")
        return cursor.fetchall()
    finally:
        conn.close()

# =====================================================
# 🔹 CHECKOUT (Pindah dari transactions.py)
# =====================================================
@router.post("/checkout")
def checkout(
    trx: schemas.TransactionCreate,
    user: dict = Depends(security.get_current_user)
):
    # Validasi Role: Hanya Kasir atau Admin yang bisa checkout
    if user["role"] not in ["kasir", "admin"]:
        raise HTTPException(403, "Hanya kasir yang dapat melakukan transaksi")

    conn = database.get_db()
    cursor = conn.cursor()

    try:
        conn.start_transaction()

        total_amount = sum(item.price * item.qty for item in trx.items)
        # Generate Invoice
        invoice_no = f"INV-{int(datetime.utcnow().timestamp())}"

        # 1. INSERT KE TABEL TRANSAKSI (Header)
        cursor.execute("""
            INSERT INTO transactions (user_id, invoice_no, total_amount)
            VALUES (%s, %s, %s)
        """, (user["id"], invoice_no, total_amount))

        trx_id = cursor.lastrowid

        # 2. INSERT KE DETAIL TRANSAKSI & UPDATE STOK
        for item in trx.items:
            # Masukkan detail item
            cursor.execute("""
                INSERT INTO transaction_items
                (transaction_id, product_id, quantity, price_at_transaction)
                VALUES (%s, %s, %s, %s)
            """, (trx_id, item.product_id, item.qty, item.price))

            # Kurangi stok produk secara otomatis
            cursor.execute("""
                UPDATE products 
                SET stock = stock - %s 
                WHERE id = %s
            """, (item.qty, item.product_id))

        conn.commit()
        
        # Kembalikan key "invoice" agar sesuai dengan Dashboard.jsx
        return {
            "invoice": invoice_no, 
            "total_amount": total_amount
        }

    except Exception as e:
        conn.rollback()
        raise HTTPException(500, f"Transaksi gagal: {str(e)}")
    finally:
        conn.close()