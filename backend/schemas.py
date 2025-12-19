from pydantic import BaseModel
from typing import Optional, List

# ==========================================
# 1. AUTH SCHEMAS
# ==========================================
class LoginRequest(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

class UserRegister(BaseModel):
    username: str
    password: str
    role: str




# ==========================================
# 2. SUPPLIER SCHEMAS (FINAL & BENAR)
# ==========================================
class SupplierBase(BaseModel):
    name: str
    contact: Optional[str] = None


class SupplierCreate(SupplierBase):
    pass


class SupplierResponse(SupplierBase):
    id: int

    class Config:
        orm_mode = True


# ==========================================
# 3. PRODUCT SCHEMAS
# ==========================================
class ProductBase(BaseModel):
    name: str
    price: float
    stock: int


class ProductCreate(ProductBase):
    supplier_id: int


class ProductResponse(ProductBase):
    id: int
    supplier_id: Optional[int] = None
    supplier_name: Optional[str] = None

    class Config:
        orm_mode = True


# ==========================================
# 4. TRANSACTION SCHEMAS
# ==========================================
class CartItem(BaseModel):
    product_id: int
    qty: int
    price: float


class TransactionCreate(BaseModel):
    items: List[CartItem]


# ==========================================
# 5. REPORT SCHEMAS
# ==========================================
class ReportData(BaseModel):
    report_date: str
    total_omset: float
    total_trx: int
    last_updated: str
