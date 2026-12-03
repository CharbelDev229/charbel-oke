import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LanguageProvider from './i18n/LanguageProvider';
import ContentProvider from './content/ContentProvider';
import PublicLayout from './components/PublicLayout';
import Home from './pages/Home';
import ProjectPage from './pages/ProjectPage';
import NotFound from './pages/NotFound';
import Credits from './pages/Credits';

// L'administration n'est jamais téléchargée par les visiteurs.
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <Routes>
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={null}>
                <AdminApp />
              </Suspense>
            }
          />
          <Route
            element={
              <ContentProvider>
                <PublicLayout />
              </ContentProvider>
            }
          >
            <Route index element={<Home />} />
            <Route path="projets/:slug" element={<ProjectPage />} />
            <Route path="credits" element={<Credits />} />
            {/* Anciennes adresses */}
            <Route path="project/*" element={<Navigate to="/#travaux" replace />} />
            <Route path="login" element={<Navigate to="/admin" replace />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </LanguageProvider>
    </BrowserRouter>
  );
}
