from fastapi import APIRouter, HTTPException
from mysql.connector import IntegrityError
import database, schemas, security

router = APIRouter(tags=["Authentication"])

# 1. LOGIN (menggunakan JSON)
@router.post("/token", response_model=schemas.Token)
def login(data: schemas.LoginRequest):  # menerima JSON {username, password}
    conn = database.get_db()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute("SELECT * FROM users WHERE username = %s", (data.username,))
    user = cursor.fetchone()
    conn.close()

    if not user or not security.verify_password(data.password, user['password_hash']):
        raise HTTPException(status_code=400, detail="Username atau Password Salah")
    
    token = security.create_access_token({
        "sub": user['username'], 
        "role": user['role'], 
        "id": user['id']
    })
    
    return {"access_token": token, "token_type": "bearer", "role": user['role']}

# 2. REGISTER
@router.post("/register")
def register(user: schemas.UserRegister):
    conn = database.get_db()
    cursor = conn.cursor()
    
    if user.role not in ['admin', 'kasir']:
        raise HTTPException(status_code=400, detail="Role harus 'admin' atau 'kasir'")

    hashed_password = security.get_password_hash(user.password)

    try:
        sql = "INSERT INTO users (username, password_hash, role) VALUES (%s, %s, %s)"
        cursor.execute(sql, (user.username, hashed_password, user.role))
        conn.commit()
        return {"message": "User berhasil dibuat", "username": user.username}
    except IntegrityError:
        conn.rollback()
        raise HTTPException(status_code=400, detail="Username sudah dipakai")
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()
