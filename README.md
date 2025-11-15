# Mini Udemy – Full Stack Online Learning Platform

A full-stack online learning platform built with PERN (Postgres, Express, React, Node.js).  
It includes student and instructor roles, course management, quizzes, video lessons with progress tracking, Razorpay payments, and Supabase-backed authentication, database, and storage.

---

## 1. Overview

This project implements a functional learning platform similar to Udemy.  
It supports:

- Browsing and purchasing courses
- Secure video delivery via signed URLs
- Per-lesson progress tracking
- Quizzes with single-attempt rules
- Instructor-side course creation tools
- Analytics including revenue and student progress

The backend is built with **Node.js + Express + Supabase**,  
and the frontend uses **React + Vite + TailwindCSS**.

## 2. Tech Stack

### Frontend
- React (with React Router)
- Vite
- TailwindCSS
- Axios
- Chart.js (for analytics)
- Razorpay Checkout

### Backend
- Node.js + Express
- Supabase (PostgreSQL, RLS, Auth, Storage)
- Multer (for video and thumbnail uploads)
- Razorpay (payment gateway)
- JWT Authentication

## 3. Project Structure

```
mini-udemy
├─ backend
│  ├─ controllers
│  ├─ routes
│  ├─ middlewares
│  ├─ supabase
│  ├─ .env
│  ├─ index.js
│  ├─ package.json
│  └─ ...
├─ frontend
│  ├─ src
│  ├─ public
│  ├─ .env
│  ├─ index.html
│  ├─ vite.config.js
│  ├─ package.json
│  └─ ...
└─ README.md
```

---

## 4. Environment Variables

### Backend `.env`
```
PORT=
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=
FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`
```
VITE_API_BASE_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY=rzp_test_...
```

---

## 5. Installation and Setup

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 6. Core Features

### Student Capabilities
- Sign up, login, and access dashboard
- Purchase courses using Razorpay (test mode)
- Stream lessons securely with signed URLs
- Auto-save lesson progress with resume support
- Take quizzes (restricted to one attempt per module)
- Track progress visually with dashboards

### Instructor Capabilities
- Convert account to instructor
- Create, update, and delete courses
- Upload thumbnails and video lessons
- Add modules, lessons, and quizzes
- View real-time analytics (students, revenue)
- Track student progress per course

### Backend Features
- Full Supabase RLS enforcement
- Secure storage handling for videos and thumbnails
- Razorpay payment verification logic
- Modular controllers and clean routing
- Progress tracking backend logic with aggregation

## 7. API Overview

Key endpoints include:

### Auth  
`POST /auth/signup`  
`POST /auth/login`

### Courses  
`POST /courses`  
`PUT /courses/:id`  
`GET /courses/:id`  
`GET /courses/getdb/dbtype?role=student|instructor`

### Modules  
`POST /modules/:courseId`  
`PUT /modules/:moduleId`  
`DELETE /modules/:moduleId`

### Lessons  
`POST /lessons/:moduleId`  
`PUT /lessons/:lessonId`  
`DELETE /lessons/:lessonId`  
`GET /lessons/stream/:lessonId`

### Quiz  
`GET /quiz/:moduleId`  
`POST /quiz/:moduleId`  
`PUT /quiz/:quizId`  
`DELETE /quiz/:quizId`  
`GET /quiz/attempt/:moduleId`  
`POST /quiz/submit/:moduleId`

### Payments  
`POST /payment/create-order`  
`POST /payment/verify`

### Progress  
`POST /progress/update/:courseId`  
`GET /progress/video/:videoId`  
`GET /progress/course/:courseId`  
`GET /progress/course-progress/:courseId` (Instructor only)

## 8. Frontend Pages

- `Home` – Public landing page  
- `Courses` – Course listing with filters  
- `CourseDetail` – Course description + purchase flow  
- `CourseLearn` – Video player + progress + quizzes  
- `StudentDashboard` – Purchases + progress  
- `InstructorDashboard` – Course list + analytics  
- `CreateCourse / EditCourse` – Full editor  
- `Teach / TeachOnboard` – Instructor onboarding

## 9. Notes

This project was built under a strict deadline for submission.  
The backend is designed professionally with strong logic; the frontend is intentionally kept functional and minimal with room for future complete overhaul for frontend.