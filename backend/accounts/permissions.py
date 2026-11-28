
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminOrReadOnly(BasePermission):
    """
    Moi nguoi deu co the doc du lieu.
    Chi Admin duoc them, sua, xoa.
    """

    def has_permission(self, request, view):

        if request.method in SAFE_METHODS:
            return True

        return (
            request.user
            and request.user.is_authenticated
            and request.user.is_superuser
        )


class IsAdmin(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.is_superuser
        )


class IsStaffOrAdmin(BasePermission):

    def has_permission(self, request, view):
        user = request.user

        return (
            user
            and user.is_authenticated
            and (
                user.is_superuser
                or user.role in ['ADMIN', 'STAFF']
            )
        )

class IsCatalogManagerOrReadOnly(BasePermission):

    def has_permission(self, request, view):

        if request.method in SAFE_METHODS:
            return True

        user = request.user

        if not user or not user.is_authenticated:
            return False

        if request.method == 'DELETE':
            return (
                user.is_superuser
                or user.role == 'ADMIN'
            )

        return (
            user.is_superuser
            or user.role in ['ADMIN', 'STAFF']
        )
