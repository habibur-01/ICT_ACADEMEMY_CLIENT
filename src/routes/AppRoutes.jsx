import { Routes, Route } from "react-router-dom";
import { HomePage } from "../pages/common/HomePage";
import { CoursesPage } from "../pages/common/CoursesPage";
import { CourseDetailPage } from "../pages/common/CourseDetailPage";
import { NotFoundPage } from "../pages/common/NotFoundPage";
import { ForgotPasswordPage } from "../pages/auth/ForgotPasswordPage";
import { VerifyEmailPage } from "../pages/auth/VerifyEmailPage";
import { DashboardPage } from "../pages/student/DashboardPage";
import { ExamPage } from "../pages/student/ExamPage";
import { AdminPage } from "../pages/admin/AdminPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import { GuestRoute } from "./GuestRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import AdminOverviewPage from "../pages/admin/AdminOverviewPage";
import AdminLayout from "../layouts/AdminLayout";
import AdminCoursesPage from "../pages/admin/AdminCoursesPage";
import AdminExamsPage from "../pages/admin/AdminExamsPage";
import AdminTeamPage from "../pages/admin/AdminTeamPage";
import AdminStudentsPage from "../pages/admin/AdminStudentsPage";
import AdminMessagesPage from "../pages/admin/AdminMessagesPage";
import { MainLayout } from "../layouts/MainLayout";
import AdminEnrollments from "../pages/admin/AdminEnrollments";

export function AppRoutes() {
  return (
    <Routes>
      {/* Common Routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="course/:id" element={<CourseDetailPage />} />
      </Route>

      {/* Auth Routes */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />

      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      {/* Student Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute role="student">
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/exam/:id"
        element={
          <ProtectedRoute role="student">
            <ExamPage />
          </ProtectedRoute>
        }
      />

      {/* Admin Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="courses" element={<AdminCoursesPage />} />
        <Route path="exams" element={<AdminExamsPage />} />
        <Route path="team" element={<AdminTeamPage />} />
        <Route path="students" element={<AdminStudentsPage />} />
        <Route path="messages" element={<AdminMessagesPage />} />
        <Route path="enrollments" element={<AdminEnrollments />} />
      </Route>

      {/* 404 Not Found */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
