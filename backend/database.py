import mysql.connector

# Konfigurasi Database
DB_CONFIG = {
    "host": "host.docker.internal",
    "user": "root",      # Default XAMPP/Laragon biasanya root
    "password": "",      # Kosongkan jika tidak ada password
    "database": "toko_db"
}

def get_db():
    """Membuka koneksi database baru untuk setiap request"""
    conn = mysql.connector.connect(**DB_CONFIG)
    return conn