"""Caso de uso para listar todos los usuarios (solo ADMIN)."""

from app.application.dtos.user_dtos import UserOutput
from app.domain.entities.user import User
from app.domain.exceptions.user_exceptions import ForbiddenException
from app.domain.repositories.user_repository import UserRepository


class ListUsers:
    """Orquesta el listado de usuarios para el panel de administracion."""

    def __init__(self, repository: UserRepository) -> None:
        """Guarda el repositorio inyectado."""
        self._repository = repository

    def execute(self, requester: User) -> list[UserOutput]:
        """Devuelve todos los usuarios (solo un ADMIN puede hacerlo)."""
        # Autorizacion: el rol del solicitante viene del token validado.
        if requester.role != "ADMIN":
            raise ForbiddenException("Only admins can list users.")

        return [
            UserOutput(
                id=user.id,  # type: ignore[arg-type]
                username=user.username,
                email=user.email,
                role=user.role,  # type: ignore[arg-type]
            )
            for user in self._repository.list_all()
        ]
