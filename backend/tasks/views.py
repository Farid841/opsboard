import csv

from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action, api_view
from rest_framework.response import Response

from .models import Task
from .permissions import IsManager, TaskPermission, is_manager
from .serializers import TaskSerializer, UserSerializer

User = get_user_model()


@api_view(["GET"])
def me(request):
    return Response(UserSerializer(request.user).data)


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.filter(is_active=True).order_by("username")
    serializer_class = UserSerializer
    permission_classes = [IsManager]
    pagination_class = None


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [TaskPermission]
    filterset_fields = ["status", "priority", "assignee"]
    search_fields = ["title", "description"]
    ordering_fields = ["created_at", "due_date", "priority"]

    def get_queryset(self):
        qs = Task.objects.select_related("assignee")
        if not is_manager(self.request.user):
            qs = qs.filter(assignee=self.request.user)
        if self.request.query_params.get("overdue") == "true":
            qs = qs.filter(due_date__lt=timezone.localdate()).exclude(status=Task.Status.DONE)
        return qs

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=False)
    def stats(self, request):
        qs = self.filter_queryset(self.get_queryset())
        today = timezone.localdate()
        totals = qs.aggregate(
            total=Count("id"),
            done=Count("id", filter=Q(status=Task.Status.DONE)),
            overdue=Count("id", filter=Q(due_date__lt=today) & ~Q(status=Task.Status.DONE)),
        )
        by_status = dict(qs.values_list("status").annotate(n=Count("id")))
        by_assignee = list(
            qs.filter(assignee__isnull=False)
            .values("assignee__username")
            .annotate(open=Count("id", filter=~Q(status=Task.Status.DONE)), done=Count("id", filter=Q(status=Task.Status.DONE)))
            .order_by("-open")
        )
        return Response({**totals, "by_status": by_status, "by_assignee": by_assignee})

    @action(detail=False)
    def export(self, request):
        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="tasks.csv"'
        writer = csv.writer(response)
        writer.writerow(["id", "title", "status", "priority", "assignee", "due_date", "created_at"])
        for t in self.filter_queryset(self.get_queryset()):
            writer.writerow([t.id, t.title, t.status, t.priority, t.assignee.username if t.assignee else "", t.due_date or "", t.created_at.isoformat()])
        return response
