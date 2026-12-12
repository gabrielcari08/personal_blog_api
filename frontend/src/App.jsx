import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";

import { onSessionExpired } from "./api/client.js";
import RequireAdmin from "./components/features/admin/RequireAdmin.jsx";
import Navbar from "./components/layout/Navbar.jsx";
import PageContainer from "./components/layout/PageContainer.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import ArticleCreatePage from "./pages/ArticleCreatePage.jsx";
import ArticleDetailPage from "./pages/ArticleDetailPage.jsx";
import ArticleEditPage from "./pages/ArticleEditPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import GuestRoute from "./routes/GuestRoute.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";

/**
 * Redirige a login cuando el cliente HTTP emite `session-expired` (BR-9),
 * conservando la ruta de origen como `state.from` para volver tras el login.
 * Se difiere al siguiente tick para que `AuthContext` limpie la sesión primero.
 */
function SessionExpiredRedirect() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;

    const unsubscribe = onSessionExpired(() => {
      if (location.pathname === "/login") {
        return;
      }

      const from = `${location.pathname}${location.search}${location.hash}`;
      setTimeout(() => {
        if (!cancelled) {
          navigate("/login?reason=session_expired", {
            replace: true,
            state: { from },
          });
        }
      }, 0);
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [location, navigate]);

  return null;
}

/**
 * Árbol de rutas y layout común. Exportado aparte del router para que las
 * pruebas de integración puedan montarlo con `MemoryRouter`.
 */
export function AppRoutes() {
  return (
    <>
      <SessionExpiredRedirect />
      <Navbar />
      <PageContainer>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/articles/:id" element={<ArticleDetailPage />} />
          <Route
            path="/articles/new"
            element={
              <ProtectedRoute>
                <ArticleCreatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/articles/:id/edit"
            element={
              <ProtectedRoute>
                <ArticleEditPage />
              </ProtectedRoute>
            }
          />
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
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminDashboardPage />
              </RequireAdmin>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </PageContainer>
    </>
  );
}

/**
 * Composición global: toasts -> auth -> router (plan §2).
 */
export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
