# 🎯 QuizMaster — Full-Stack Quiz Application

A production-ready quiz platform built with **Django REST Framework** (backend) and **React + Vite** (frontend).

---

## 🏗️ Architecture

```
quiz_app/
├── backend/           # Django project settings & URLs
├── accounts/          # Auth app — User model, JWT login/register
├── quizzes/           # Quiz app — Quiz, Question, Choice, Attempt models
├── frontend/          # Vite + React SPA
│   └── src/
│       ├── api/       # Axios client with JWT interceptors
│       ├── store/     # Zustand auth state
│       ├── pages/     # Route-level page components
│       ├── components/
│       │   ├── ui/    # Button, Card, Badge, Input, Spinner
│       │   ├── layout/# Navbar
│       │   └── auth/  # ProtectedRoute
│       └── index.css  # Global design tokens (CSS vars)
├── start_backend.sh
└── start_frontend.sh
```

---

## ⚙️ Tech Stack

| Layer       | Tech                                              |
|-------------|---------------------------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS, React Router v6     |
| State       | Zustand (persist), React Hot Toast                |
| HTTP        | Axios + JWT interceptor (auto-refresh)            |
| Backend     | Django 5, Django REST Framework                   |
| Auth        | SimpleJWT (access 60min / refresh 7 days)         |
| Database    | SQLite (swap to PostgreSQL for production)        |

---

## 🚀 Getting Started

### Backend
```bash
cd quiz_app
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers Pillow
python manage.py migrate
python manage.py runserver
# API: http://localhost:8000/api/
```

### Frontend
```bash
cd quiz_app/frontend
npm install
npm run dev
# App: http://localhost:5173
```

---

## 🔐 Demo Accounts

| Role       | Email                    | Password      |
|------------|--------------------------|---------------|
| Admin      | admin@quiz.com           | admin123      |
| Instructor | instructor@quiz.com      | instructor123 |
| Student    | student@quiz.com         | student123    |

Admin panel: http://localhost:8000/admin/

---

## 📡 API Endpoints

### Auth
| Method | Endpoint                    | Description          |
|--------|-----------------------------|----------------------|
| POST   | /api/auth/register/         | Register user        |
| POST   | /api/auth/login/            | Login (get tokens)   |
| POST   | /api/auth/token/refresh/    | Refresh access token |
| GET    | /api/auth/profile/          | Get my profile       |
| PATCH  | /api/auth/profile/          | Update profile       |
| POST   | /api/auth/change-password/  | Change password      |
| GET    | /api/auth/leaderboard/      | Top 10 users         |

### Quizzes
| Method | Endpoint                        | Description             |
|--------|---------------------------------|-------------------------|
| GET    | /api/quiz/                      | List published quizzes  |
| POST   | /api/quiz/                      | Create quiz (instructor)|
| GET    | /api/quiz/{id}/                 | Quiz detail             |
| GET    | /api/quiz/{id}/take/            | Quiz for playing        |
| POST   | /api/quiz/{id}/submit/          | Submit answers          |
| GET    | /api/quiz/{id}/leaderboard/     | Quiz leaderboard        |
| GET    | /api/quiz/attempts/my/          | My attempt history      |
| GET    | /api/quiz/attempts/{id}/        | Single attempt result   |
| GET    | /api/quiz/dashboard/stats/      | Dashboard statistics    |
| GET    | /api/quiz/categories/           | All categories          |

---

## 🎨 Features

### Student
- ✅ Register / Login with JWT
- ✅ Browse & search quizzes (filter by category, difficulty)
- ✅ Timed quiz with real-time countdown
- ✅ Detailed result + answer review with explanations
- ✅ Attempt history
- ✅ Global leaderboard
- ✅ Personal dashboard with stats

### Instructor
- ✅ Everything above
- ✅ Create quizzes with MCQ / True-False questions
- ✅ Save as draft or publish
- ✅ Manage questions & choices
- ✅ View quiz-level leaderboard & attempt stats

---

## 🔧 Production Checklist

- [ ] Change `SECRET_KEY` in settings.py
- [ ] Set `DEBUG = False`
- [ ] Switch to PostgreSQL
- [ ] Set proper `ALLOWED_HOSTS`
- [ ] Run `python manage.py collectstatic`
- [ ] Set up Gunicorn + Nginx
- [ ] Build frontend: `npm run build` → serve `dist/`
