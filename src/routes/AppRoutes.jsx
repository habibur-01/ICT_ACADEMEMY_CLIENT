import { Routes, Route, Navigate } from "react-router-dom";

// Auth Routes
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import { GuestRoute } from "./GuestRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import { ForgotPasswordPage } from "../pages/auth/ForgotPasswordPage";
import { VerifyEmailPage } from "../pages/auth/VerifyEmailPage";

// Error Routes
import { UnauthorizedPage } from "../pages/common/UnauthorizedPage";
import { NotFoundPage } from "../pages/common/NotFoundPage";

// Layouts
import AdminLayout from "../layouts/AdminLayout";
import { MainLayout } from "../layouts/MainLayout";
import { TeacherLayout } from "../layouts/TeacherLayout";
import { StudentLayout } from "../layouts/StudentLayout";

// Punlic Routes
import { HomePage } from "../pages/common/HomePage";
import { CoursesPage } from "../pages/common/CoursesPage";
import { CourseDetailPage } from "../pages/common/CourseDetailPage";
import { PublicTestsPage } from "../pages/common/PublicTestsPage";
import { FeesPage } from "../pages/common/FeesPage";
import { InstructorsPage } from "../pages/common/InstructorsPage";

// Student Routes
import { PolicyPage } from "../pages/common/PolicyPage";
import { StudentDashboard } from "../pages/student/StudentDashboard";
import { StudentCourses } from "../pages/student/StudentCourses";
import { CoursePlayerPage } from "../pages/student/CoursePlayerPage";
import { StudentAttendancePage } from "../pages/student/StudentAttendancePage";
import { StudentResourcesPage } from "../pages/student/StudentResourcesPage";
import { LiveClassesPage } from "../pages/student/LiveClassesPage";
import { StudentTestsPage } from "../pages/student/StudentTestsPage";
import { StudentAssignmentsPage } from "../pages/student/StudentAssignmentsPage";
import { StudentDiscussionsPage } from "../pages/student/StudentDiscussionsPage";
import { TestRunnerPage } from "../pages/student/TestRunnerPage";
import { DoubtsPage } from "../pages/student/DoubtsPage";
import { StudentFeesPage } from "../pages/student/StudentFeesPage";
import { StudentCertificatesPage } from "../pages/student/StudentCertificatesPage";
import { StudentProfilePage } from "../pages/student/StudentProfilePage";

// Teacher Routes
import { TeacherDashboard } from "../pages/teacher/TeacherDashboard";
import { TeacherCoursesPage } from "../pages/teacher/TeacherCoursesPage";
import { TeacherStudentsPage } from "../pages/teacher/TeacherStudentsPage";
import { TeacherMaterialsPage } from "../pages/teacher/TeacherMaterialsPage";
import { TeacherModulesLessonsPage } from "../pages/teacher/TeacherModulesLessonsPage";
import { TeacherExamsPage } from "../pages/teacher/TeacherExamsPage";
import { TeacherAssignmentsPage } from "../pages/teacher/TeacherAssignmentsPage";
import { AdminAssignmentsPage } from "../pages/admin/AdminAssignmentsPage";
import { TeacherLiveClassesPage } from "../pages/teacher/TeacherLiveClassesPage";
import { TeacherResultsPage } from "../pages/teacher/TeacherResultsPage";
import { TeacherAnnouncementsPage } from "../pages/teacher/TeacherAnnouncementsPage";
import { TeacherDiscussionsPage } from "../pages/teacher/TeacherDiscussionsPage";
import { TeacherSettingsPage } from "../pages/teacher/TeacherSettingsPage";
import { TeacherAttendancePage } from "../pages/teacher/TeacherAttendancePage";
import { TeacherMcqBankPage } from "../pages/teacher/TeacherMcqBankPage";

// Admin Routes
import AdminEnrollments from "../pages/admin/AdminEnrollments";
import AdminOverviewPage from "../pages/admin/AdminOverviewPage";
import AdminCoursesPage from "../pages/admin/AdminCoursesPage";
import AdminCreateCoursePage from "../pages/admin/AdminCreateCoursePage";
import AdminBatchesPage from "../pages/admin/AdminBatchesPage";
import AdminExamsPage from "../pages/admin/AdminExamsPage";
import AdminTeamPage from "../pages/admin/AdminTeamPage";
import AdminStudentsPage from "../pages/admin/AdminStudentsPage";
import AdminMessagesPage from "../pages/admin/AdminMessagesPage";
import { AdminCategoriesPage } from "../pages/admin/AdminCategoriesPage";
import { AdminModulesPage } from "../pages/admin/AdminModulesPage";
import { AdminLessonsPage } from "../pages/admin/AdminLessonsPage";
import { AdminQuestionsPage } from "../pages/admin/AdminQuestionsPage";
import { AdminExamResultsPage } from "../pages/admin/AdminExamResultsPage";
import { AdminInstructorsPage } from "../pages/admin/AdminInstructorsPage";
import AdminInstructorAssignmentsPage from "../pages/admin/AdminInstructorAssignmentsPage";
import { AdminCertificatesPage } from "../pages/admin/AdminCertificatesPage";
import { AdminPaymentsPage } from "../pages/admin/AdminPaymentsPage";
import { AdminCouponsPage } from "../pages/admin/AdminCouponsPage";
import { AdminOperationsPage } from "../pages/admin/AdminOperationsPage";
import { AdminAnnouncementsPage } from "../pages/admin/AdminAnnouncementsPage";
import { AdminReportsPage } from "../pages/admin/AdminReportsPage";
import { AdminCmsPage } from "../pages/admin/AdminCmsPage";
import { AdminRolesPage } from "../pages/admin/AdminRolesPage";
import { AdminActivityLogsPage } from "../pages/admin/AdminActivityLogsPage";
import { AdminAuthSettingsPage } from "../pages/admin/AdminAuthSettingsPage";
import { AdminAutoCertificatesPage } from "../pages/admin/AdminAutoCertificatesPage";
import { AdminPaymentGatewayPage } from "../pages/admin/AdminPaymentGatewayPage";
import { AdminRevenuePage } from "../pages/admin/AdminRevenuePage";


export function AppRoutes() {
  return (
    <Routes>
      {/* Common Routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="course/:id" element={<CourseDetailPage />} />
        <Route path="/tests" element={<PublicTestsPage />} />
        <Route path="/course-fees" element={<FeesPage />} />
        <Route path="/privacy" element={<PolicyPage type="privacy" />} />
        <Route path="/refund" element={<PolicyPage type="refund" />} />
        <Route path="/instructors" element={<InstructorsPage />} />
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
      </Route>

      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Protected Student Routes */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="courses" element={<StudentCourses />} />
        <Route path="courses/:courseId" element={<CoursePlayerPage />} />
        <Route path="attendance" element={<StudentAttendancePage />} />
        <Route path="resources" element={<StudentResourcesPage />} />
        <Route path="live-classes" element={<LiveClassesPage />} />
        <Route path="tests" element={<StudentTestsPage />} />
        <Route path="tests/:testId" element={<TestRunnerPage />} />
        <Route path="assignments" element={<StudentAssignmentsPage />} />
        <Route path="doubts" element={<DoubtsPage />} />
        <Route path="discussions" element={<StudentDiscussionsPage />} />
        <Route path="fees" element={<StudentFeesPage />} />
        <Route path="certificates" element={<StudentCertificatesPage />} />
        <Route path="profile" element={<StudentProfilePage />} />
      </Route>

      {/* Protected Teacher Routes */}
      <Route
        path="/teacher"
        element={
          <ProtectedRoute allowedRoles={["teacher"]}>
            <TeacherLayout />
          </ProtectedRoute>
        }
      >
        {/* OVERVIEW */}
        <Route index element={<TeacherDashboard />} />
        <Route path="courses" element={<TeacherCoursesPage />} />
        <Route path="students" element={<TeacherStudentsPage />} />
        <Route path="materials" element={<TeacherMaterialsPage />} />
        {/* ACADEMIC MANAGEMENT */}
        <Route path="modules-lessons" element={<TeacherModulesLessonsPage />} />
        <Route path="exams" element={<TeacherExamsPage mode="overview" />} />
        <Route path="exams/create" element={<TeacherExamsPage mode="create" />} />
        <Route path="exams/questions" element={<TeacherExamsPage mode="questions" />} />
        <Route path="exams/attempts" element={<TeacherExamsPage mode="attempts" />} />
        <Route path="exams/evaluate" element={<TeacherExamsPage mode="evaluate" />} />
        <Route path="assignments" element={<TeacherAssignmentsPage />} />
        <Route path="live-classes" element={<TeacherLiveClassesPage />} />
        <Route path="live-classes/:classId/attendance" element={<TeacherAttendancePage />} />
        <Route path="results" element={<TeacherExamsPage mode="results" />} />
        {/* COMMUNICATION */}
        <Route path="announcements" element={<TeacherAnnouncementsPage />} />
        <Route path="discussions" element={<TeacherDiscussionsPage />} />
        {/* ACCOUNT */}
        <Route path="profile" element={<StudentProfilePage />} />
        <Route path="settings" element={<TeacherSettingsPage />} />
        {/* Legacy / Quick-access Routes */}
        <Route path="attendance" element={<TeacherAttendancePage />} />
        <Route path="mcq-bank" element={<TeacherMcqBankPage />} />
      </Route>

      {/* Admin Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="courses" element={<AdminCoursesPage />} />
        <Route path="courses/new" element={<AdminCreateCoursePage />} />
        <Route path="courses/batches" element={<AdminBatchesPage />} />
        <Route path="courses/categories" element={<AdminCategoriesPage />} />
        <Route path="courses/modules" element={<AdminModulesPage />} />
        <Route path="courses/lessons" element={<AdminLessonsPage />} />
        <Route path="exams" element={<AdminExamsPage mode="overview" />} />
        <Route path="exams/all" element={<AdminExamsPage mode="all" />} />
        <Route path="exams/create" element={<AdminExamsPage mode="create" />} />
        <Route path="exams/questions" element={<AdminExamsPage mode="questions" />} />
        <Route path="exams/attempts" element={<AdminExamsPage mode="attempts" />} />
        <Route path="exams/results" element={<AdminExamsPage mode="results" />} />
        <Route path="team" element={<AdminTeamPage />} />
        <Route path="students" element={<AdminStudentsPage />} />
        <Route path="messages" element={<AdminMessagesPage />} />
        <Route path="students/enrollments" element={<AdminEnrollments />} />
        {/* Main Menu Direct Routes */}
        <Route path="instructors" element={<AdminInstructorsPage />} />
        <Route
          path="instructors/assignments"
          element={<AdminInstructorAssignmentsPage />}
        />
        <Route path="assignments" element={<TeacherAssignmentsPage />} />
        <Route path="certificates" element={<AdminCertificatesPage />} />
        {/* Management Direct Routes */}
        <Route path="payments" element={<AdminPaymentsPage />} />
        <Route path="coupons" element={<AdminCouponsPage />} />
        <Route path="support" element={<AdminOperationsPage />} />
        <Route path="announcements" element={<AdminAnnouncementsPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        {/* Website & System Direct Routes */}
        <Route path="cms" element={<AdminCmsPage />} />
        <Route path="roles" element={<AdminRolesPage />} />
        <Route path="auth-settings" element={<AdminAuthSettingsPage />} />
        <Route path="activity-logs" element={<AdminActivityLogsPage />} />
        <Route
          path="automated-certificates"
          element={<AdminAutoCertificatesPage />}
        />
        {/* Direct Sub-route Aliases */}
        <Route
          path="certificates/automation"
          element={<AdminAutoCertificatesPage />}
        />
        <Route path="finance/gateways" element={<AdminPaymentGatewayPage />} />
        <Route path="finance/coupons" element={<AdminCouponsPage />} />
        <Route path="finance/revenue" element={<AdminRevenuePage />} />
        <Route path="system/roles" element={<AdminRolesPage />} />
        <Route
          path="system/activity-logs"
          element={<AdminActivityLogsPage />}
        />
        {/* Legacy Redirects */}
        <Route
          path="users"
          element={<Navigate to="/admin/students" replace />}
        />
        <Route
          path="enrollments"
          element={<Navigate to="/admin/students/enrollments" replace />}
        />
      </Route>

      {/* 404 Not Found */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
