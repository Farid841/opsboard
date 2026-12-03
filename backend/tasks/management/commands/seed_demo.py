import random
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.management.base import BaseCommand
from django.utils import timezone

from tasks.models import Task
from tasks.permissions import MANAGER_GROUP

User = get_user_model()

TITLES = [
    "Prepare weekly report", "Restock warehouse A", "Onboard new hire", "Fix login issue",
    "Review supplier contract", "Update pricing sheet", "Plan team meeting", "Audit inventory",
    "Call back client", "Clean up CRM data", "Schedule maintenance", "Publish newsletter",
]


class Command(BaseCommand):
    help = "Create demo users (password: demo1234) and tasks."

    def handle(self, *args, **options):
        managers, _ = Group.objects.get_or_create(name=MANAGER_GROUP)
        manager = self._user("manager", "Maya", "Martin")
        manager.groups.add(managers)
        staff = [self._user(u, f, l) for u, f, l in [("alex", "Alex", "Dubois"), ("sam", "Sam", "Leroy"), ("nina", "Nina", "Petit")]]

        today = timezone.localdate()
        for title in TITLES:
            Task.objects.get_or_create(
                title=title,
                defaults={
                    "status": random.choice(Task.Status.values),
                    "priority": random.choice(Task.Priority.values),
                    "assignee": random.choice(staff),
                    "created_by": manager,
                    "due_date": today + timedelta(days=random.randint(-5, 14)),
                },
            )
        self.stdout.write(self.style.SUCCESS("Demo data ready. Login: manager / demo1234"))

    def _user(self, username, first, last):
        user, created = User.objects.get_or_create(username=username, defaults={"first_name": first, "last_name": last})
        if created:
            user.set_password("demo1234")
            user.save()
        return user
