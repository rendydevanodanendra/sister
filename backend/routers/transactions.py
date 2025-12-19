from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
import database, schemas, security

router = APIRouter(
    prefix="/transactions",
    tags=["Transactions"]
)

# =====================================================
# 🔹 KASIR — CHECKOUT
# =====================================================
@router.post("/checkout")
def checkout(
    trx: schemas.TransactionCreate,
    user: dict = Depends(security.get_current_user)
):
    conn = database.get_db()
    cursor = conn.cursor()

    try:
        conn.start_transaction()

        total_amount = sum(item.price * item.qty for item in trx.items)
        invoice_no = f"INV-{int(datetime.utcnow().timestamp())}"

        # HEADER
        cursor.execute("""
            INSERT INTO transactions (user_id, invoice_no, total_amount)
            VALUES (%s, %s, %s)
        """, (user["id"], invoice_no, total_amount))

        trx_id = cursor.lastrowid

        # DETAIL
        cursor.executemany("""
            INSERT INTO transaction_items
            (transaction_id, product_id, quantity, price_at_transaction)
            VALUES (%s, %s, %s, %s)
        """, [
            (trx_id, item.product_id, item.qty, item.price)
            for item in trx.items
        ])

        conn.commit()
        return {
            "invoice_no": invoice_no,
            "total_amount": total_amount
        }

    except Exception as e:
        conn.rollback()
        raise HTTPException(500, f"Transaksi gagal: {str(e)}")
    finally:
        conn.close()


# =====================================================
# 🔹 ADMIN — LIST TRANSAKSI
# =====================================================
@router.get("/")
def get_transactions(
    user: dict = Depends(security.get_current_user)
):
    if user["role"] not in ["admin", "manager"]:
        raise HTTPException(403, "Akses ditolak")

    conn = database.get_db()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                t.id,
                t.invoice_no,
                t.total_amount,
                t.trx_date,
                t.created_at,
                u.username AS kasir
            FROM transactions t
            LEFT JOIN users u ON u.id = t.user_id
            ORDER BY t.created_at DESC
        """)
        return cursor.fetchall()
    finally:
        conn.close()


# =====================================================
# 🔹 ADMIN — DETAIL TRANSAKSI (🔥 FIX UTAMA)
# =====================================================
@router.get("/{transaction_id}")
def get_transaction_detail(
    transaction_id: int,
    user: dict = Depends(security.get_current_user)
):
    if user["role"] not in ["admin", "manager"]:
        raise HTTPException(403, "Akses ditolak")

    conn = database.get_db()
    cursor = conn.cursor(dictionary=True)

    try:
        # ===== HEADER =====
        cursor.execute("""
            SELECT
                t.id,
                t.invoice_no,
                t.total_amount,
                t.trx_date,
                t.created_at,
                u.username AS kasir
            FROM transactions t
            LEFT JOIN users u ON u.id = t.user_id
            WHERE t.id = %s
        """, (transaction_id,))
        trx = cursor.fetchone()

        if not trx:
            raise HTTPException(404, "Transaksi tidak ditemukan")

        # ===== DETAIL (FIX: PAKAI invoice_no) =====
        cursor.execute("""
            SELECT
                p.name AS product_name,
                ti.quantity,
                ti.price_at_transaction
            FROM transaction_items ti
            JOIN transactions t ON t.id = ti.transaction_id
            LEFT JOIN products p ON p.id = ti.product_id
            WHERE t.invoice_no = %s
        """, (trx["invoice_no"],))

        trx["items"] = cursor.fetchall()
        return trx

    finally:
        conn.close()
