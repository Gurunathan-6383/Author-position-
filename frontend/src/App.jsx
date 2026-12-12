import { Navigate, Route, Routes } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './components/layout/PublicLayout';
import AdminLayout, { ProtectedRoute } from './components/layout/AdminLayout';

import Home from './pages/Home';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import PublicationCategoryPage from './pages/PublicationCategoryPage';
import PublicationCategoryDetail from './pages/PublicationCategoryDetail';
import BookChapterDetail from './pages/BookChapterDetail';

import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminBookChapters from './pages/admin/BookChapters';
import AdminCategoryPublications from './pages/admin/CategoryPublications';
import AdminEnquiries from './pages/admin/Enquiries';
import AdminSettings from './pages/admin/Settings';

import { CATEGORIES } from './lib/constants';

export default function App() {
  return (
    <SettingsProvider>
      <ToastProvider>
        <AuthProvider>
    <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/journal-publication" element={<PublicationCategoryPage category={CATEGORIES.journal_publication} />} />
          <Route path="/journal-publication/:id" element={<PublicationCategoryDetail categoryKey="journal_publication" />} />
          <Route path="/book-isbn-publication" element={<PublicationCategoryPage category={CATEGORIES.book_isbn_publication} />} />
          <Route path="/book-isbn-publication/:id" element={<PublicationCategoryDetail categoryKey="book_isbn_publication" />} />
          <Route path="/conference-publication" element={<PublicationCategoryPage category={CATEGORIES.conference_publication} />} />
          <Route path="/conference-publication/:id" element={<PublicationCategoryDetail categoryKey="conference_publication" />} />
          <Route path="/patent" element={<PublicationCategoryPage category={CATEGORIES.patent} />} />
          <Route path="/patent/:id" element={<PublicationCategoryDetail categoryKey="patent" />} />
          <Route path="/book-chapter" element={<PublicationCategoryPage category={CATEGORIES.book_chapter_scopus} />} />
          <Route path="/book-chapter/:id" element={<BookChapterDetail />} />
          <Route path="/contact" element={<Contact />} />

          {/* Backward-compatible redirects */}
          <Route path="/book-chapters" element={<Navigate to="/book-chapter" replace />} />
          <Route path="/book-chapters/:id" element={<Navigate to="/book-chapter" replace />} />
          <Route path="/research-papers" element={<Navigate to="/journal-publication" replace />} />
          <Route path="/research-papers/:id" element={<Navigate to="/journal-publication" replace />} />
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
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="journal-publication" element={<AdminCategoryPublications categoryKey="journal_publication" />} />
          <Route path="book-isbn-publication" element={<AdminCategoryPublications categoryKey="book_isbn_publication" />} />
          <Route path="conference-publication" element={<AdminCategoryPublications categoryKey="conference_publication" />} />
          <Route path="patent" element={<AdminCategoryPublications categoryKey="patent" />} />
          <Route path="book-chapters" element={<AdminBookChapters />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          <Route path="bookings" element={<AdminEnquiries bookingsOnly />} />
          <Route path="settings" element={<AdminSettings />} />
          {/* Legacy */}
          <Route path="research-papers" element={<Navigate to="/admin/journal-publication" replace />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
        </AuthProvider>
      </ToastProvider>
    </SettingsProvider>
  );
}
