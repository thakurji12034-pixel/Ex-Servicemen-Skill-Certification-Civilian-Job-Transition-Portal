import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import VeteranDashboardPage from './pages/VeteranDashboardPage.jsx';
import SkillMapperPage from './pages/SkillMapperPage.jsx';
import TrainingPage from './pages/TrainingPage.jsx';
import JobBoardPage from './pages/JobBoardPage.jsx';
import EmployerDashboardPage from './pages/EmployerDashboardPage.jsx';
import AdminPanelPage from './pages/AdminPanelPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />
            <main className="flex-1 flex flex-col">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/register" element={<AuthPage />} />
                <Route path="/admin/login" element={<AuthPage adminPortal />} />
                <Route path="/skill-mapper" element={<SkillMapperPage />} />
                <Route path="/training" element={<TrainingPage />} />
                <Route path="/jobs" element={<JobBoardPage />} />
                <Route
                  path="/veteran"
                  element={
                    <ProtectedRoute allowedRoles={['veteran']}>
                      <VeteranDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employer"
                  element={
                    <ProtectedRoute allowedRoles={['employer']}>
                      <EmployerDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminPanelPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
