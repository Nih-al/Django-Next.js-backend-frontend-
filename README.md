# Django + Next.js Project

This repository combines a Django backend API with two Next.js frontends.

- `backend/` - Django project providing a TODO API and app logic.
- `frontend/` - Primary Next.js application built with React and TypeScript.
- `event-board/` - Secondary Next.js application that runs on a separate port.

## Repository Structure

- `backend/`
  - `manage.py` - Django management CLI.
  - `todo_project/` - Django project settings, URLs, and ASGI/WGI configuration.
  - `todos/` - Django app with models, serializers, views, and routes.
  - `db.sqlite3` - SQLite database for local development.

- `frontend/`
  - `package.json` - Next.js app dependencies and scripts.
  - `src/app/` - React pages and styles.
  - `src/lib/api.ts` - API utilities for the frontend.

- `event-board/`
  - `package.json` - Next.js app dependencies and scripts.
  - `src/app/` - React pages and styles.
  - `src/lib/api.ts` - API utilities for the event board.

## Tech Stack

- Django
- SQLite
- Next.js
- React
- TypeScript
- ESLint

## Local Setup

### Backend

1. Open a terminal and navigate to `backend/`:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```
3. Install Django and related packages manually if no requirements file exists:
   ```bash
   pip install django djangorestframework
   ```
4. Apply database migrations:
   ```bash
   python manage.py migrate
   ```
5. Start the backend server:
   ```bash
   python manage.py runserver

### Frontend

Open a separate terminal and navigate to frontend/: bash
cd frontend
npm install
npm run dev
The primary app should be available at:
http://localhost:3000

### Event Board

Open another terminal and navigate to event-board/: bash
cd event-board
npm install
npm run dev
The event board app should be available at:
http://localhost:3001

## Notes

The backend uses SQLite for local development. If you want a different database, update backend/todo_project/settings.py.
Both Next.js apps are configured with the same dependencies, but they run on different ports.
If you add a requirements.txt file for backend dependencies, you can replace the manual pip install command with: bash
pip install -r requirements.txt

## Useful Commands

Backend migrations: python manage.py migrate
Backend shell: python manage.py shell
Frontend dev server: npm run dev
Build production app: npm run build
Lint code: npm run lint
```