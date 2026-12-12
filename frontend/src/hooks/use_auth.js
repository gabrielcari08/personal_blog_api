import { useCallback, useState } from "react";

import { useAuthContext } from "../context/AuthContext.jsx";
import { GENERIC_ERROR, INVALID_CREDENTIALS } from "../utils/messages.js";
import { validate_login, validate_register } from "../utils/validators.js";

/**
 * Hook de autenticación para formularios: añade validación cliente, manejo de
 * errores y estado de envío sobre el AuthContext.
 * @returns {{
 *   session: import("../types/models.js").AuthSession | null,
 *   user: { id: number | string, username: string, role: "USER" | "ADMIN" } | null,
 *   isAuthenticated: boolean,
 *   isAdmin: boolean,
 *   login: (payload: import("../types/models.js").LoginFormState) => Promise<object>,
 *   register: (payload: import("../types/models.js").RegisterFormState) => Promise<object>,
 *   loginError: string | null,
 *   isSubmitting: boolean
 * }}
 */
export function useAuth() {
  const {
    session,
    user,
    isAuthenticated,
    isAdmin,
    login: context_login,
    register: context_register,
  } = useAuthContext();

  const [login_error, set_login_error] = useState(null);
  const [is_submitting, set_is_submitting] = useState(false);

  const login = useCallback(
    async (payload) => {
      const field_errors = validate_login(payload);
      if (Object.keys(field_errors).length > 0) {
        set_login_error(null);
        return { fieldErrors: field_errors };
      }

      set_login_error(null);
      set_is_submitting(true);
      try {
        await context_login(payload);
        return { ok: true };
      } catch (error) {
        if (error?.code === "invalid_credentials") {
          // BR-6: un único mensaje genérico, sin revelar qué credencial falló.
          set_login_error(INVALID_CREDENTIALS);
          return { global: INVALID_CREDENTIALS };
        }

        const api_field_errors = error?.fieldErrors ?? {};
        if (error?.status === 400 && Object.keys(api_field_errors).length > 0) {
          return { fieldErrors: api_field_errors };
        }

        set_login_error(GENERIC_ERROR);
        return { global: GENERIC_ERROR };
      } finally {
        set_is_submitting(false);
      }
    },
    [context_login],
  );

  const register = useCallback(
    async (payload) => {
      const field_errors = validate_register(payload);
      if (Object.keys(field_errors).length > 0) {
        return { fieldErrors: field_errors };
      }

      set_is_submitting(true);
      try {
        await context_register(payload);
        return { ok: true };
      } catch (error) {
        // 409 (duplicados) y 400 ya vienen mapeados a campos por el cliente HTTP.
        const api_field_errors = error?.fieldErrors ?? {};
        if (
          (error?.status === 400 || error?.status === 409) &&
          Object.keys(api_field_errors).length > 0
        ) {
          return { fieldErrors: api_field_errors };
        }

        return { global: GENERIC_ERROR };
      } finally {
        set_is_submitting(false);
      }
    },
    [context_register],
  );

  return {
    session,
    user,
    isAuthenticated,
    isAdmin,
    login,
    register,
    loginError: login_error,
    isSubmitting: is_submitting,
  };
}

// Alias con el nombre del plan. No contiene llamadas a hooks, solo referencia.
export const use_auth = useAuth;
