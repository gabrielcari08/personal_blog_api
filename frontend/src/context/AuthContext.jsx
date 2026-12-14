import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { onSessionExpired } from "../api/client.js";
import * as auth_service from "../services/auth_service.js";
import { decode, is_expired } from "../utils/jwt.js";
import { GENERIC_ERROR } from "../utils/messages.js";
import { clear_token, get_token, set_token } from "../utils/storage.js";

const AuthContext = createContext(null);

/**
 * Construye la sesión del cliente a partir del token y sus claims.
 * @param {string} token
 * @param {ReturnType<typeof decode>} claims
 * @returns {import("../types/models.js").AuthSession}
 */
function build_session(token, claims) {
  return {
    access_token: token,
    user_id: claims.user_id,
    username: claims.username,
    role: claims.role,
    expires_at: claims.exp,
  };
}

/**
 * Valida que los claims esenciales existan y que el token no esté vencido.
 * @param {ReturnType<typeof decode>} claims
 * @returns {boolean}
 */
function is_valid_claims(claims) {
  return (
    Boolean(claims) &&
    claims.user_id != null &&
    typeof claims.username === "string" &&
    claims.username !== "" &&
    (claims.role === "USER" || claims.role === "ADMIN") &&
    !is_expired(claims)
  );
}

/**
 * Lee la sesión persistida al arrancar la app (plan §5.1).
 * @returns {import("../types/models.js").AuthSession | null}
 */
function read_stored_session() {
  const token = get_token();
  if (!token) {
    return null;
  }

  const claims = decode(token);
  if (!is_valid_claims(claims)) {
    clear_token();
    return null;
  }

  return build_session(token, claims);
}

/**
 * Provee el estado de sesión, login/registro, cierre de sesión y expiración.
 * @param {{ children: import("react").ReactNode }} props
 */
export function AuthProvider({ children }) {
  const [session, set_session] = useState(() => read_stored_session());

  // Cierra la sesión local: borra el token persistido y el estado en memoria.
  const logout = useCallback(() => {
    clear_token();
    set_session(null);
  }, []);

  // El cliente HTTP avisa cuando un 401 cierra la sesión.
  useEffect(() => onSessionExpired(logout), [logout]);

  const login = useCallback(async (payload) => {
    const result = await auth_service.login(payload);
    const token = result?.access_token;
    const claims = token ? decode(token) : null;

    if (!token || !is_valid_claims(claims)) {
      clear_token();
      set_session(null);
      throw {
        status: 0,
        code: "invalid_token",
        globalMessage: GENERIC_ERROR,
        fieldErrors: {},
      };
    }

    set_token(token);
    set_session(build_session(token, claims));
    return result;
  }, []);

  const register = useCallback(async (payload) => {
    // BR-7: se registra sin guardar token ni abrir sesión.
    return auth_service.register(payload);
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session
        ? { id: session.user_id, username: session.username, role: session.role }
        : null,
      isAuthenticated: Boolean(session),
      isAdmin: session?.role === "ADMIN",
      login,
      register,
      handleSessionExpired: logout,
      logout,
    }),
    [session, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// El hook convive con el provider por cohesión del módulo.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider.");
  }
  return context;
}
