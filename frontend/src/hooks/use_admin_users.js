import { useCallback, useEffect, useState } from "react";

import { useToast } from "../context/ToastContext.jsx";
import * as user_service from "../services/user_service.js";
import { FORBIDDEN, GENERIC_ERROR, USER_PROMOTED } from "../utils/messages.js";

// Traduce el fallo al copy no técnico; un 403 tiene mensaje propio (BR-14, BR-18).
function error_message(api_error) {
  if (api_error?.status === 403) {
    return FORBIDDEN;
  }
  return api_error?.globalMessage ?? GENERIC_ERROR;
}

/**
 * Lista de usuarios para el panel ADMIN y promoción a ADMIN (BR-14).
 * Refresca la fila afectada con la respuesta del backend.
 * @returns {{
 *   users: import("../types/models.js").User[],
 *   loading: boolean,
 *   error: string | null,
 *   refetch: () => Promise<void>,
 *   promote: (id: number | string) => Promise<object>,
 *   promotingId: number | string | null
 * }}
 */
export function useAdminUsers() {
  const { showToast } = useToast();
  const [users, set_users] = useState([]);
  const [loading, set_loading] = useState(true);
  const [error, set_error] = useState(null);
  const [promoting_id, set_promoting_id] = useState(null);

  // Carga sin tocar `loading`: la primera vez ya arranca en true.
  const load = useCallback(async () => {
    try {
      const data = await user_service.list();
      set_users(Array.isArray(data) ? data : []);
      set_error(null);
    } catch (api_error) {
      set_error(error_message(api_error));
    } finally {
      set_loading(false);
    }
  }, []);

  useEffect(() => {
    // Carga inicial desde la API; las actualizaciones ocurren tras el await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const refetch = useCallback(async () => {
    set_loading(true);
    set_error(null);
    await load();
  }, [load]);

  const promote = useCallback(
    async (user_id) => {
      if (user_id == null) {
        return { ok: false };
      }

      set_promoting_id(user_id);
      try {
        const updated = await user_service.promote(user_id);
        set_users((current) =>
          current.map((user) => (String(user.id) === String(updated.id) ? updated : user)),
        );
        showToast({ type: "success", message: USER_PROMOTED });
        return { ok: true, user: updated };
      } catch (api_error) {
        showToast({ type: "error", message: error_message(api_error) });
        return { ok: false };
      } finally {
        set_promoting_id(null);
      }
    },
    [showToast],
  );

  return {
    users,
    loading,
    error,
    refetch,
    promote,
    promotingId: promoting_id,
  };
}

// Alias con el nombre del plan; no contiene llamadas a hooks, solo referencia.
export const use_admin_users = useAdminUsers;
