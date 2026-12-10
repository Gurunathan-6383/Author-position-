import { Navigate, Route, Routes } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './components/layout/PublicLayout';
import AdminLayout, { ProtectedRoute } from './components/layout/AdminLayout';
import Home from './pages/Home';
import BookChapters from './pages/BookChapters';
import BookChapterDetail from './pages/BookChapterDetail';
import ResearchPapers from './pages/ResearchPapers';
import ResearchPaperDetail from './pages/ResearchPaperDetail';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminBookChapters from './pages/admin/BookChapters';
import AdminResearchPapers from './pages/admin/ResearchPapers';
import AdminEnquiries from './pages/admin/Enquiries';
import AdminMessages from './pages/admin/Messages';
import AdminSettings from './pages/admin/Settings';

export default function App() {
  return (
    <SettingsProvider>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="book-chapters" element={<BookChapters />} />
              <Route path="book-chapters/:id" element={<BookChapterDetail />} />
              <Route path="research-papers" element={<ResearchPapers />} />
              <Route path="research-papers/:id" element={<ResearchPaperDetail />} />
              <Route path="contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="/admin/login" element={<AdminLogin />} />

            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="book-chapters" element={<AdminBookChapters />} />
              <Route path="research-papers" element={<AdminResearchPapers />} />
              <Route path="enquiries" element={<AdminEnquiries />} />
              <Route path="messages" element={<AdminMessages />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </SettingsProvider>
  );
}
