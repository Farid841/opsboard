from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from rest_framework.test import APITestCase

from .models import Task
from .permissions import MANAGER_GROUP

User = get_user_model()


class TaskApiTests(APITestCase):
    def setUp(self):
        self.manager = User.objects.create_user("manager", password="pw")
        self.manager.groups.add(Group.objects.create(name=MANAGER_GROUP))
        self.staff = User.objects.create_user("staff", password="pw")
        self.other = User.objects.create_user("other", password="pw")
        self.task = Task.objects.create(title="Mine", assignee=self.staff)
        Task.objects.create(title="Not mine", assignee=self.other, status=Task.Status.DONE)

    def test_manager_sees_all_tasks(self):
        self.client.force_authenticate(self.manager)
        self.assertEqual(self.client.get("/api/tasks/").data["count"], 2)

    def test_staff_sees_only_own_tasks(self):
        self.client.force_authenticate(self.staff)
        self.assertEqual(self.client.get("/api/tasks/").data["count"], 1)

    def test_staff_can_only_update_status(self):
        self.client.force_authenticate(self.staff)
        url = f"/api/tasks/{self.task.id}/"
        self.assertEqual(self.client.patch(url, {"status": "done"}).status_code, 200)
        self.assertEqual(self.client.patch(url, {"title": "Hacked"}).status_code, 403)

    def test_staff_cannot_create(self):
        self.client.force_authenticate(self.staff)
        self.assertEqual(self.client.post("/api/tasks/", {"title": "x"}).status_code, 403)

    def test_stats_and_export(self):
        self.client.force_authenticate(self.manager)
        stats = self.client.get("/api/tasks/stats/").data
        self.assertEqual((stats["total"], stats["done"]), (2, 1))
        export = self.client.get("/api/tasks/export/")
        self.assertEqual(export["Content-Type"], "text/csv")
        self.assertIn(b"Mine", export.content)

    def test_overdue_filter(self):
        from datetime import date
        Task.objects.create(title="Late", assignee=self.staff, due_date=date(2020, 1, 1))
        self.client.force_authenticate(self.manager)
        self.assertEqual(self.client.get("/api/tasks/?overdue=true").data["count"], 1)

    def test_requires_auth(self):
        self.assertEqual(self.client.get("/api/tasks/").status_code, 401)
