# OpsBoard

Team task and operations dashboard, with a **Django REST Framework** API and a **React (TypeScript)** frontend.

![Dashboard](docs/dashboard.png)

## Features

- JWT authentication with automatic token refresh
- Role-based access: **managers** manage all tasks, **staff** see and update only their own
- Task CRUD with filters, full-text search and ordering
- Live KPIs (completion rate, overdue tasks) and per-assignee workload chart
- CSV export respecting the active filters
- Django admin, demo data seeding, Docker Compose stack, GitHub Actions CI

## Stack

| Layer | Tech |
|---|---|
| API | Django 5, DRF, SimpleJWT, django-filter, PostgreSQL |
| Frontend | React 19, TypeScript, Vite, TanStack Query, Tailwind CSS, Recharts |
| Ops | Docker, Nginx, Gunicorn, GitHub Actions |

## Run with Docker

```bash
docker compose up --build
docker compose exec backend python manage.py seed_demo
```

Open http://localhost:8080 and log in with `manager` / `demo1234` (staff: `alex`, `sam`, `nina`).

## Run locally

```bash
# API
cd backend
pip install -r requirements.txt
python manage.py migrate && python manage.py seed_demo
python manage.py runserver

# Frontend (proxies /api to :8000)
cd frontend
npm install && npm run dev
```

## API

| Endpoint | Description |
|---|---|
| `POST /api/auth/token/` | Obtain JWT pair |
| `GET /api/me/` | Current user and role |
| `GET/POST /api/tasks/` | List (`?status=&priority=&assignee=&search=&ordering=`) / create |
| `PATCH/DELETE /api/tasks/{id}/` | Update / delete |
| `GET /api/tasks/stats/` | Aggregated KPIs |
| `GET /api/tasks/export/` | CSV export |
| `GET /api/users/` | Team members (managers only) |

## Tests

```bash
cd backend && python manage.py test
```
