import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuthContext } from "../context/AuthContext.jsx";

/**
 * Exige una sesión válida; si no existe, redirige a login conservando la ruta
 * de origen y el motivo de expiración (BR-9).
 * @param {{ children?: import("react").ReactNode }} props
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthContext();
  const location = useLocation();

  if (!isAuthenticated) {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login?reason=session_expired" replace state={{ from }} />;
  }

  return children ?? <Outlet />;
}
