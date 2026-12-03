from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Task
from .permissions import is_manager

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name", "email", "role"]

    def get_role(self, user):
        return "manager" if is_manager(user) else "staff"


class TaskSerializer(serializers.ModelSerializer):
    assignee_detail = UserSerializer(source="assignee", read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)

    class Meta:
        model = Task
        fields = [
            "id", "title", "description", "status", "priority", "assignee", "assignee_detail",
            "due_date", "is_overdue", "created_at", "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]
