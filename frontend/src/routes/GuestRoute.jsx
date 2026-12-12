import { Navigate, Outlet } from "react-router-dom";

import { useAuthContext } from "../context/AuthContext.jsx";

/**
 * Rutas solo para invitados: con sesión activa redirige al inicio.
 * @param {{ children?: import("react").ReactNode }} props
 */
export default function GuestRoute({ children }) {
  const { isAuthenticated } = useAuthContext();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children ?? <Outlet />;
}
