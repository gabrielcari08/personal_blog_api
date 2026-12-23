# ==============================================================================
# ETAPA 1: BUILDER
# Preparar y compliar las dependencias
# ==============================================================================

# Se crea la imagen basade en Python 3.12 Slim. 
FROM python:3.12-slim AS builder

# Variables de entorno
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Directorio de trabajo. Se indica que se va a trabajar dentro de /app.
WORKDIR /app

# Herramientas necesarias para compilar algunas dependencias de Python
# y librerías de PostgreSQL.
RUN apt-get update && apt-get install -y --no-install-recommends gcc libpq-dev && rm -rf /var/lib/apt/lists/*

# Copiar e instalar las dependencias.
COPY requirements.txt .

RUN pip install --prefix=/install --no-cache-dir -r requirements.txt

# ==============================================================================
# ETAPA 2: RUNNER
# Ejecuta la aplicacion usando las dependencias del BUILDER
# ==============================================================================

# Se crea otra imagen desde 0. 
FROM python:3.12-slim AS runner

# Variables de entorno.
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app

# Directorio de trabajo.
WORKDIR /app

# Dependencias necesarias únicamente durante la ejecución.
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    && rm -rf /var/lib/apt/lists/*

# Se copian las dependencias instaladas desde el builder.
COPY --from=builder /install /usr/local

# Se copia la aplicación y los archivos de migraciones.
COPY ./app /app/app
COPY ./alembic.ini /app/alembic.ini
COPY ./alembic /app/alembic

# Puerto.
EXPOSE 8000

# Arranque de producción: migra, crea el admin inicial y levanta uvicorn
# respetando el puerto que provea el hosting (PORT, por defecto 8000).
CMD ["sh", "-c", "alembic upgrade head && python -m app.infrastructure.db.seeds.run_admin_seed && exec uvicorn app.entrypoints.api.main:app --host 0.0.0.0 --port ${PORT:-8000}"]