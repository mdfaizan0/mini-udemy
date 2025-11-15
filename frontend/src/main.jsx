import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import './index.css'
import App from './App.jsx'
import { lazy } from 'react'
import { AuthProvider } from './context/AuthContext.jsx'

const Login = lazy(() => import('./pages/Login.jsx'))
const Signup = lazy(() => import('./pages/Signup.jsx'))
const StudentDashboard = lazy(() => import('./pages/StudentDashboard.jsx'))
const Courses = lazy(() => import('./pages/Courses.jsx'))
const CourseDetail = lazy(() => import('./pages/CourseDetail.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))
const Teach = lazy(() => import('./pages/Teach.jsx'))
const InstructorSignup = lazy(() => import('./pages/InstructorSignup.jsx'))
const TeachOnboard = lazy(() => import('./pages/TeachOnboard.jsx'))
const InstructorDashboard = lazy(() => import('./pages/InstructorDashboard.jsx'))
const Verified = lazy(() => import('./pages/Verified.jsx'))
const CourseLearn = lazy(() => import('./pages/CourseLearn.jsx'))
const CourseAnalytics = lazy(() => import('./pages/CourseAnalytics.jsx'))
const CreateCourse = lazy(() => import('./pages/CreateCourse.jsx'))
const EditCourse = lazy(() => import('./pages/EditCourse.jsx'))
const Home = lazy(() => import('./pages/Home.jsx'))
const ProtectedRoute = lazy(() => import('./components/ProtectedRoute.jsx'))

const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <NotFound />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/login", element: <Login /> },
      { path: "/signup", element: <Signup /> },
      { path: "/courses", element: <Courses /> },
      { path: "/dashboard/student", element: <ProtectedRoute><StudentDashboard /></ProtectedRoute> },
      { path: "/teach", element: <Teach /> },
      { path: "/instructor/signup", element: <InstructorSignup /> },
      { path: "/instructor/onboard", element: <TeachOnboard /> },
      { path: "/dashboard/instructor", element: <ProtectedRoute><InstructorDashboard /></ProtectedRoute> },
      { path: "/dashboard/instructor/analytics/:courseId", element: <ProtectedRoute><CourseAnalytics /></ProtectedRoute> },
      { path: "/verified", element: <Verified /> },
      { path: "/course/:id", element: <CourseDetail /> },
      { path: "/course/learn/:id", element: <ProtectedRoute><CourseLearn /></ProtectedRoute> },
      { path: "/course/create", element: <ProtectedRoute><CreateCourse /></ProtectedRoute> },
      { path: "/course/edit/:courseId", element: <ProtectedRoute><EditCourse /></ProtectedRoute> },
    ]
  }
])

createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <RouterProvider router={appRouter} />
  </AuthProvider>
)
