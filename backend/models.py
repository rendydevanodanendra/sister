from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

# ==========================================
# 1. TABEL USER (Untuk Login Admin/Kasir)
# ==========================================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="admin")  # 'admin' atau 'kasir'


# ==========================================
# 2. TABEL SUPPLIER (Data Pemasok)
# ==========================================
class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    phone = Column(String, nullable=True)
    address = Column(Text, nullable=True)

    # Relasi: Satu Supplier bisa punya banyak Produk
    # 'cascade="all, delete"' berarti jika Supplier dihapus, produknya ikut terhapus (hati-hati)
    # atau biarkan default (produknya jadi yatim piatu / error jika ada foreign key constraint)
    products = relationship("Product", back_populates="supplier")


# ==========================================
# 3. TABEL PRODUCT (Data Barang)
# ==========================================
class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    price = Column(Float)
    stock = Column(Integer)
    image_url = Column(String, nullable=True)

    # Foreign Key ke Supplier
    # nullable=True agar produk lama yang belum punya supplier tidak error
    supplier_id = Column(Integer, ForeignKey("suppliers.id"), nullable=True)
    
    # Relasi Balik
    supplier = relationship("Supplier", back_populates="products")
    transaction_items = relationship("TransactionItem", back_populates="product")


# ==========================================
# 4. TABEL TRANSAKSI (Nota/Header)
# ==========================================
class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    total_amount = Column(Float)
    payment_method = Column(String, default="cash")  # cash, qris, transfer
    
    # Waktu otomatis terisi saat data dibuat
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relasi ke Item Transaksi
    items = relationship("TransactionItem", back_populates="transaction")


# ==========================================
# 5. TABEL ITEM TRANSAKSI (Detail Barang yg Dibeli)
# ==========================================
class TransactionItem(Base):
    __tablename__ = "transaction_items"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(Integer, ForeignKey("transactions.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    
    quantity = Column(Integer)
    price_at_transaction = Column(Float) # Harga saat transaksi terjadi (penting utk histori)

    # Relasi Balik
    transaction = relationship("Transaction", back_populates="items")
    product = relationship("Product", back_populates="transaction_items")