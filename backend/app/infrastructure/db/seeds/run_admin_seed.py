"""Ejecuta el seed del administrador inicial desde la linea de comandos."""

from app.entrypoints.api.v1.dependencies import SessionLocal
from app.infrastructure.db.seeds.admin_seed import ensure_admin_exists
from app.infrastructure.services.bcrypt_password_hasher import BcryptPasswordHasher


def main() -> None:
    """Crea el ADMIN inicial si no existe (idempotente)."""
    session = SessionLocal()
    try:
        result = ensure_admin_exists(session, BcryptPasswordHasher())
        print(f"Admin seed: {result}")
    finally:
        session.close()


if __name__ == "__main__":
    main()
