import { Navigate, Outlet } from "react-router-dom";

import { useAuthContext } from "../../../context/AuthContext.jsx";

/**
 * Restringe el acceso al rol ADMIN; un usuario autenticado sin ese rol
 * vuelve al inicio sin ver el contenido (BR-14).
 * @param {{ children?: import("react").ReactNode }} props
 */
export default function RequireAdmin({ children }) {
  const { isAuthenticated, isAdmin } = useAuthContext();

  if (!isAuthenticated) {
    return <Navigate to="/login?reason=session_expired" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children ?? <Outlet />;
}
