"""Pruebas unitarias del caso de uso ListUsers."""

from typing import Optional

import pytest

from app.application.use_cases.user.list_users import ListUsers
from app.domain.entities.user import User
from app.domain.exceptions.user_exceptions import ForbiddenException
from app.domain.repositories.user_repository import UserRepository


class InMemoryUserRepository(UserRepository):
    """Repositorio falso que solo expone el listado."""

    def __init__(self, users: list[User]) -> None:
        """Guarda los usuarios de prueba."""
        self._users = users

    def get_by_id(self, user_id: int) -> Optional[User]:
        """No se usa en estas pruebas."""
        raise NotImplementedError

    def get_by_username(self, username: str) -> Optional[User]:
        """No se usa en estas pruebas."""
        raise NotImplementedError

    def get_by_email_normalized(self, email_normalized: str) -> Optional[User]:
        """No se usa en estas pruebas."""
        raise NotImplementedError

    def get_by_identifier(self, identifier: str) -> Optional[User]:
        """No se usa en estas pruebas."""
        raise NotImplementedError

    def list_all(self) -> list[User]:
        """Devuelve los usuarios en el orden dado."""
        return list(self._users)

    def save(self, user: User) -> User:
        """No se usa en estas pruebas."""
        raise NotImplementedError

    def update(self, user: User) -> User:
        """No se usa en estas pruebas."""
        raise NotImplementedError


def _user(user_id: int, username: str, role: str = "USER") -> User:
    """Construye un usuario valido para las pruebas."""
    return User(
        id=user_id,
        username=username,
        email=f"{username}@example.com",
        password_hash="hashed",
        role=role,
    )


def test_admin_can_list_users() -> None:
    """Un ADMIN recibe todos los usuarios sin datos sensibles."""
    users = [_user(1, "adminuser", "ADMIN"), _user(2, "normaluser")]
    use_case = ListUsers(InMemoryUserRepository(users))

    result = use_case.execute(requester=users[0])

    assert [output.id for output in result] == [1, 2]
    assert result[1].username == "normaluser"


def test_non_admin_cannot_list_users() -> None:
    """Un USER es rechazado con ForbiddenException."""
    admin = _user(1, "adminuser", "ADMIN")
    regular = _user(2, "normaluser")
    use_case = ListUsers(InMemoryUserRepository([admin, regular]))

    with pytest.raises(ForbiddenException):
        use_case.execute(requester=regular)
