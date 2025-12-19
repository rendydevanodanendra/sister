from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

# [PENTING] Import get_db jika ingin digunakan untuk pengecekan koneksi
from database import get_db 

# Import Controller (Routers)
from routers import auth, products, transactions, reports, suppliers, kasir

app = FastAPI(title="Toko Backend API")

# --- FIX CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- REGISTER ROUTERS ---
app.include_router(auth.router)
app.include_router(products.router)
app.include_router(transactions.router)
app.include_router(reports.router)
app.include_router(suppliers.router)
app.include_router(kasir.router)

@app.get("/")
def root():
    # Opsional: Cek apakah database bisa terhubung
    try:
        conn = get_db()
        conn.close()
        db_status = "Connected"
    except Exception as e:
        db_status = f"Error: {str(e)}"
        
    return {
        "message": "System Online", 
        "port": 5000, 
        "database": db_status
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)