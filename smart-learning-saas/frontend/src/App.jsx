import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// ======================
// Admin Pages
// ======================
import AdminDashboard from "./pages/admin/AdminDashboard";
import Organizations from "./pages/admin/Organizations";
import Courses from "./pages/admin/Courses";
import Lessons from "./pages/admin/Lessons";
import Enrollments from "./pages/admin/Enrollments";
import Assignments from "./pages/admin/Assignments";
import Certificates from "./pages/admin/Certificates";
import Notifications from "./pages/admin/Notifications";
import Payments from "./pages/admin/Payments";
import Reports from "./pages/admin/Reports";
import CreateCourse from "./pages/admin/CreateCourse";
import CreateLesson from "./pages/admin/CreateLesson";
import CreateEnrollment from "./pages/admin/CreateEnrollment";
import CreateAssignment from "./pages/admin/CreateAssignment";
import GenerateCertificate from "./pages/admin/GenerateCertificate";
import CreateNotification from "./pages/admin/CreateNotification";
import Results from "./pages/Admin/Results";
import ResultAnalytics from "./pages/Admin/ResultAnalytics";
import Users from "./pages/admin/Users";
// ======================
// Instructor Pages
// ======================
import InstructorDashboard from "./pages/instructor/InstructorDashboard";
import InstructorMyCourses from "./pages/instructor/MyCourses";
import InstructorLessons from "./pages/instructor/InstructorLessons";
import InstructorAssignments from "./pages/instructor/InstructorAssignments";
import InstructorStudents from "./pages/instructor/InstructorStudents";
import InstructorCertificates from "./pages/instructor/InstructorCertificates";
import ReviewAssignment from "./pages/instructor/ReviewAssignment";
import InstructorCreateAssignment from "./pages/instructor/CreateAssignment";
import CreateQuiz from "./pages/instructor/CreateQuiz";
import InstructorQuizzes from "./pages/instructor/InstructorQuizzes";
import AddQuestion from "./pages/instructor/AddQuestion";
import EditQuiz from "./pages/instructor/EditQuiz";
import QuizResults from "./pages/instructor/QuizResults";
import EditAssignment from "./pages/instructor/EditAssignment";
import AssignmentDetails from "./pages/instructor/AssignmentDetails";
import SubmissionHistory from "./pages/instructor/SubmissionHistory";
import GradeAssignment from "./pages/instructor/GradeAssignment";
import AssignmentAnalytics from "./pages/instructor/AssignmentAnalytics";
import InstructorCreateCourse from "./pages/instructor/CreateCourse";
import InstructorCreateLesson from "./pages/instructor/CreateLesson";
import Exams from "./pages/Instructor/Exams";
import CreateExam from "./pages/Instructor/CreateExam";
import EditExam from "./pages/Instructor/EditExam";
import ExamQuestions from "./pages/Instructor/ExamQuestions";
import CreateExamQuestion from "./pages/Instructor/CreateExamQuestion";
import EditExamQuestion from "./pages/Instructor/EditExamQuestion";
import InstructorAssignmentSubmissions from "./pages/instructor/InstructorAssignmentSubmissions";
import InstructorQuizResults from "./pages/instructor/InstructorQuizResults";

// ======================
// Student Pages
// ======================
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentCourses from "./pages/student/StudentCourses";
import StudentLessons from "./pages/student/StudentLessons";
import StudentAssignments from "./pages/student/StudentAssignments";
import StudentCertificates from "./pages/student/StudentCertificates";
import StudentPayments from "./pages/student/StudentPayments";
import StudentProfile from "./pages/student/StudentProfile";
import SubmitAssignment from "./pages/student/SubmitAssignment";
import StudentQuizzes from "./pages/student/StudentQuizzes";
import AttemptQuiz from "./pages/student/AttemptQuiz";
import QuizResult from "./pages/student/QuizResult";
import AssignmentResult from "./pages/student/AssignmentResult";
import BrowseCourses from "./pages/student/BrowseCourses";
import MakePayment from "./pages/student/MakePayment";
import AvailableExams from "./pages/Student/AvailableExams";
import TakeExam from "./pages/Student/TakeExam";
import ExamResult from "./pages/Student/ExamResult";
import StudentExams from "./pages/student/StudentExams";
import StripeCheckout from "./pages/student/StripeCheckout";
import MyCourses from "./pages/student/MyCourses";
// ======================
// Layouts
// ======================
import AdminLayout from "./layouts/AdminLayout";
import InstructorLayout from "./layouts/InstructorLayout";
import StudentLayout from "./layouts/StudentLayout";

// ======================
// Protected Route
// ======================
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* ===========================
          Public Routes
      =========================== */}

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ===========================
          Admin Routes
      =========================== */}

      <Route
        element={
          <ProtectedRoute roles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/organizations" element={<Organizations />} />
        <Route path="/users" element={<Users />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/lessons" element={<Lessons />} />
        <Route path="/enrollments" element={<Enrollments />} />
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/certificates" element={<Certificates />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/reports" element={<Reports />} />
        <Route
  path="/admin/create-course"
  element={<CreateCourse />}
/>
<Route
  path="/admin/create-lesson"
  element={<CreateLesson />}
/>
<Route
  path="/admin/create-enrollment"
  element={<CreateEnrollment />}
/>
<Route
  path="/admin/create-assignment"
  element={<CreateAssignment />}
/>
<Route
  path="/admin/generate-certificate"
  element={<GenerateCertificate />}
/>
<Route
  path="/admin/create-notification"
  element={<CreateNotification />}
/>
<Route
  path="/admin/results"
  element={<Results />}
/>
<Route
  path="/admin/result-analytics"
  element={<ResultAnalytics />}
/>
<Route
  path="/admin/users"
  element={<Users />}
/>
      </Route>

      {/* ===========================
          Instructor Routes
      =========================== */}

      <Route
        element={
          <ProtectedRoute roles={["instructor"]}>
            <InstructorLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/instructor" element={<InstructorDashboard />} />
        <Route path="/instructor/courses" element={<InstructorMyCourses />} />
        <Route
          path="/instructor/my-courses"
          element={<InstructorMyCourses />}
        />
        <Route
          path="/instructor/lessons"
          element={<InstructorLessons />}
        />
        <Route
          path="/instructor/students"
          element={<InstructorStudents />}
        />
        <Route
          path="/instructor/certificates"
          element={<InstructorCertificates />}
        />
        <Route
          path="/instructor/assignments"
          element={<InstructorAssignments />}
        />
        <Route
  path="/instructor/assignments/:id"
  element={<ReviewAssignment />}
/>
<Route
  path="/instructor/assignments/create"
  element={<InstructorCreateAssignment />}
/>
<Route
  path="/instructor/quizzes/create"
  element={<CreateQuiz />}
/>
<Route
  path="/instructor/quizzes"
  element={<InstructorQuizzes />}
/>
<Route
  path="/instructor/quizzes/:id/questions"
  element={<AddQuestion />}
/>
<Route
  path="/instructor/quizzes/edit/:id"
  element={<EditQuiz />}
/>
<Route
  path="/instructor/quiz-results"
  element={<QuizResults />}
/>
<Route
  path="/instructor/assignments/edit/:id"
  element={<EditAssignment />}
/>
<Route
  path="/instructor/assignments/:id"
  element={<AssignmentDetails />}
/>
<Route
  path="/instructor/assignments/:id/submissions"
  element={<SubmissionHistory />}
/>
<Route
  path="/instructor/assignments/:id/grade/:submissionId"
  element={<GradeAssignment />}
/>
<Route
  path="/instructor/assignments/:id/analytics"
  element={<AssignmentAnalytics />}
/>
<Route
  path="/instructor/create-course"
  element={<InstructorCreateCourse />}
/>
<Route
  path="/instructor/lessons/create"
  element={<InstructorCreateLesson />}
/>
<Route
  path="/instructor/exams"
  element={<Exams />}
/>

<Route
  path="/instructor/exams/create"
  element={<CreateExam />}
/>
<Route
  path="/instructor/exams/edit/:id"
  element={<EditExam />}
/>
<Route
  path="/instructor/exam-questions"
  element={<ExamQuestions />}
/>
<Route
  path="/instructor/exam-questions/create"
  element={<CreateExamQuestion />}
/>
<Route
  path="/instructor/exam-questions/edit/:id"
  element={<EditExamQuestion />}
/>
<Route
  path="/instructor/assignment-submissions"
  element={<InstructorAssignmentSubmissions />}
/>
<Route
  path="/instructor/quiz-results"
  element={<InstructorQuizResults />}
/>
      </Route>

      {/* ===========================
          Student Routes
      =========================== */}

      <Route
        element={
          <ProtectedRoute roles={["student"]}>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/student" element={<StudentDashboard />} />

        <Route
           path="/student/courses"
           element={<StudentCourses />}
      />
      <Route
         path="/student/lessons"
         element={<StudentLessons />}
     />
     <Route
       path="/student/assignments"
       element={<StudentAssignments />}
     />
     <Route
       path="/student/certificates"
       element={<StudentCertificates />}
     />
     <Route
       path="/student/payments"
       element={<StudentPayments />}
     />
     <Route
  path="/student/profile"
  element={<StudentProfile />}
/>
<Route
  path="/student/assignments/:id"
  element={<SubmitAssignment />}
/>
<Route
  path="/student/quizzes"
  element={<StudentQuizzes />}
/>
<Route
  path="/student/quizzes/:id"
  element={<AttemptQuiz />}
/>
<Route
  path="/student/quizzes/:id/result"
  element={<QuizResult />}
/>
<Route
  path="/student/assignments/:id/result"
  element={<AssignmentResult />}
/>
<Route
  path="/student/browse-courses"
  element={<BrowseCourses />}
/>
<Route
  path="/student/my-courses"
  element={<MyCourses />}
/>
<Route
  path="/student/payment/:courseId"
  element={<StripeCheckout />}
/>
<Route
  path="/student/make-payment"
  element={<MakePayment />}
/>
<Route
  path="/student/exams"
  element={<AvailableExams />}
/>
<Route
  path="/student/exams/:id"
  element={<TakeExam />}
/>
<Route
  path="/student/exam-result/:attemptId"
  element={<ExamResult />}
/>
<Route path="/student/exams" element={<StudentExams />} />
      </Route>

      {/* ===========================
          404 Page
      =========================== */}

      <Route
        path="*"
        element={
          <div className="flex flex-col items-center justify-center min-h-screen app-shell-bg text-center px-6">
            <p className="text-7xl font-extrabold brand-gradient-text mb-2">
              404
            </p>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">
              Page Not Found
            </h1>
            <p className="text-slate-400 mb-8 max-w-sm">
              The page you're looking for doesn't exist or may have been moved.
            </p>
            <a
              href="/login"
              className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 text-white px-6 py-3 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-200 transition-all"
            >
              Back to Login
            </a>
          </div>
        }
      />
    </Routes>
  );
}

export default App;