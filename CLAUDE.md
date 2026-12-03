# OpsBoard

Dashboard de tâches pour petites équipes. Démo de portfolio.

## Stack et structure

- `backend/` Django 6, DRF, SimpleJWT, django-filter. App `tasks` : modèle Task, permissions par rôle (groupe `manager`), endpoints `stats` et `export` CSV, filtre `overdue=true`.
- `frontend/` React 19, TypeScript, Vite, TanStack Query, Tailwind v4. Style app Rappels de macOS : barre latérale avec listes intelligentes, ronds à cocher.
- JWT stocké en localStorage avec rafraîchissement automatique (`src/api.ts`).
- Docker Compose avec Postgres et Nginx, CI GitHub Actions (tests Django, build Vite).

## Lancer

```bash
docker compose up --build
docker compose exec backend python manage.py seed_demo
```

Puis http://localhost:8080, compte `manager`, mot de passe `demo1234`. En local, SQLite par défaut : `python manage.py runserver` puis `npm run dev`.

## Vérifier

```bash
cd backend && python manage.py test
cd frontend && npm run build
```

`docs/dashboard.png` est la capture utilisée dans le README et sur la landing. La régénérer après un changement visuel.
