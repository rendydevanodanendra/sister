FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple

COPY . .

EXPOSE 5000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "5000", "--reload"]
# Gunakan image Python resmi
FROM python:3.11-slim

# Set environment variables agar output log Python tidak tertunda (langsung tampil di terminal Docker)
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Set folder kerja di dalam container
WORKDIR /app

# [TIDAK DIUBAH] Instalasi requirements tetap menggunakan mirror yang Anda minta
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple

# Copy seluruh kode backend ke dalam folder /app
COPY . .

# Expose port yang digunakan FastAPI (5000)
EXPOSE 5000

# Perintah menjalankan aplikasi
# Menambahkan --proxy-headers jika nantinya Anda menggunakan Nginx/Proxy
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "5000", "--proxy-headers", "--reload"]