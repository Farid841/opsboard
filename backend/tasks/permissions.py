from rest_framework.permissions import SAFE_METHODS, BasePermission

MANAGER_GROUP = "manager"


def is_manager(user):
    return user.is_superuser or user.groups.filter(name=MANAGER_GROUP).exists()


class TaskPermission(BasePermission):
    """Managers have full access; staff can read and update the status of their own tasks."""

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        if view.action in ("create", "destroy"):
            return is_manager(request.user)
        return True

    def has_object_permission(self, request, view, obj):
        if is_manager(request.user):
            return True
        if obj.assignee_id != request.user.id:
            return False
        return request.method in SAFE_METHODS or set(request.data) <= {"status"}


class IsManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and is_manager(request.user)
