import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import Loader from './components/common/Loader';

// Primary landing page kept eager for fastest initial LCP
import Home from './pages/Home';

// Route-based code splitting for public pages
const CourseExplore = lazy(() => import('./pages/CourseExplore'));
const VerifyCertificate = lazy(() => import('./pages/VerifyCertificate'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const NotFound = lazy(() => import('./pages/NotFound'));
const OAuthCallback = lazy(() => import('./pages/OAuthCallback'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));

// Route-based code splitting for protected & heavy pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const CourseLearn = lazy(() => import('./pages/CourseLearn'));
const CourseCreate = lazy(() => import('./pages/CourseCreate'));
const ExamTake = lazy(() => import('./pages/ExamTake'));
const ExamCreate = lazy(() => import('./pages/ExamCreate'));
const ExamResult = lazy(() => import('./pages/ExamResult'));
const ExamResults = lazy(() => import('./pages/ExamResults'));
const AssignmentView = lazy(() => import('./pages/AssignmentView'));
const CertificateView = lazy(() => import('./pages/CertificateView'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const AssignmentCreate = lazy(() => import('./pages/AssignmentCreate'));
const GradingDashboard = lazy(() => import('./pages/GradingDashboard'));

const RouteFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <Loader size="md" />
  </div>
);

function App() {
  return (
    <Router>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>
        
        {/* Standalone Auth Routes */}
        <Route path="/auth/callback" element={<OAuthCallback />} />

        {/* Public pages under MainLayout */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<CourseExplore />} />
          <Route path="/verify" element={<VerifyCertificate />} />
          <Route path="/verify/:certificateId" element={<VerifyCertificate />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
        </Route>

        {/* Protected Dashboard pages */}
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          
          {/* Admin routes */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminPanel /></ProtectedRoute>} />
          
          {/* Instructor routes */}
          <Route path="/course/create" element={<ProtectedRoute roles={['instructor', 'admin']}><CourseCreate /></ProtectedRoute>} />
          <Route path="/course/:id/edit" element={<ProtectedRoute roles={['instructor', 'admin']}><CourseCreate /></ProtectedRoute>} />
          <Route path="/exams/:id/create" element={<ProtectedRoute roles={['instructor', 'admin']}><ExamCreate /></ProtectedRoute>} />
          <Route path="/course/:courseId/assignments/create" element={<ProtectedRoute roles={['instructor', 'admin']}><AssignmentCreate /></ProtectedRoute>} />
          <Route path="/assignments/:id/edit" element={<ProtectedRoute roles={['instructor', 'admin']}><AssignmentCreate /></ProtectedRoute>} />
          <Route path="/assignments/:id/grade" element={<ProtectedRoute roles={['instructor', 'admin']}><GradingDashboard /></ProtectedRoute>} />
        </Route>

        {/* Dynamic Learning Space & Assessments (Standalone Layouts / Custom Views) */}
        <Route path="/courses/:id" element={<ProtectedRoute><MainLayout><CourseDetail /></MainLayout></ProtectedRoute>} />
        <Route path="/courses/:id/learn" element={<ProtectedRoute><CourseLearn /></ProtectedRoute>} />
        <Route path="/exams/:id/take" element={<ProtectedRoute><ExamTake /></ProtectedRoute>} />
        <Route path="/exams/:id/results" element={<ProtectedRoute><MainLayout><ExamResults /></MainLayout></ProtectedRoute>} />
        <Route path="/exams/:id/result" element={<ProtectedRoute><MainLayout><ExamResult /></MainLayout></ProtectedRoute>} />
        <Route path="/assignments/:id/view" element={<ProtectedRoute><MainLayout><AssignmentView /></MainLayout></ProtectedRoute>} />
        <Route path="/certificates/:id" element={<ProtectedRoute><MainLayout><CertificateView /></MainLayout></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="/404" element={<MainLayout><NotFound /></MainLayout>} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
