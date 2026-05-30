import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import ChatBot from './components/ChatBot';
import { useAuth } from './context/AuthContext';

// Pages
import Landing from './pages/Landing';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import Dashboard from './pages/Dashboard';
import UploadResume from './pages/UploadResume';
import ATSAnalysis from './pages/ATSAnalysis';
import SkillInsights from './pages/SkillInsights';
import AISuggestions from './pages/AISuggestions';
import JobMatch from './pages/JobMatch';
import Settings from './pages/Settings';

// ChatBot only shows for authenticated users
const AuthenticatedChatBot = () => {
  const { user } = useAuth();
  return user ? <ChatBot /> : null;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#0D1321',
              color: '#fff',
              border: '1px solid rgba(0,212,255,0.2)',
              borderRadius: '12px',
              fontSize: '14px',
              boxShadow: '0 0 20px rgba(0,212,255,0.1)',
            },
            success: { iconTheme: { primary: '#06B6D4', secondary: '#0D1321' } },
            error: { iconTheme: { primary: '#FF4F4F', secondary: '#0D1321' } },
          }}
        />

        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/signin" element={<SignIn />} />

          {/* Protected Dashboard */}
          <Route path="/" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="upload" element={<UploadResume />} />
            <Route path="ats-analysis" element={<ATSAnalysis />} />
            <Route path="skill-insights" element={<SkillInsights />} />
            <Route path="ai-suggestions" element={<AISuggestions />} />
            <Route path="job-match" element={<JobMatch />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <AuthenticatedChatBot />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
