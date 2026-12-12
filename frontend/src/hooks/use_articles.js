import { useCallback, useEffect, useState } from "react";

import { useToast } from "../context/ToastContext.jsx";
import * as article_service from "../services/article_service.js";
import {
  ARTICLE_DELETED,
  ARTICLE_NOT_FOUND,
  FORBIDDEN,
  GENERIC_ERROR,
} from "../utils/messages.js";

/**
 * Carga la lista pública de artículos con estados de carga y error (BR-17).
 * El orden es el que entrega el backend (más reciente primero), sin reordenar.
 * @returns {{
 *   articles: import("../types/models.js").Article[],
 *   loading: boolean,
 *   error: string | null,
 *   refetch: () => Promise<void>,
 *   remove: (id: number | string) => Promise<object>
 * }}
 */
export function useArticles() {
  const { showToast } = useToast();
  const [articles, set_articles] = useState([]);
  const [loading, set_loading] = useState(true);
  const [error, set_error] = useState(null);

  // Carga sin tocar `loading`: la primera vez ya arranca en true.
  const load = useCallback(async () => {
    try {
      const data = await article_service.getAll();
      set_articles(Array.isArray(data) ? data : []);
      set_error(null);
    } catch (api_error) {
      set_error(api_error?.globalMessage ?? GENERIC_ERROR);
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

  // Borrado inmediato desde la lista; refresca para respetar el orden del backend.
  const remove = useCallback(
    async (id) => {
      if (id == null) {
        return { ok: false };
      }

      try {
        await article_service.remove(id);
        showToast({ type: "success", message: ARTICLE_DELETED });
        await load();
        return { ok: true };
      } catch (api_error) {
        if (api_error?.code === "article_not_found") {
          showToast({ type: "error", message: ARTICLE_NOT_FOUND });
          await load();
        } else if (api_error?.status === 403) {
          showToast({ type: "error", message: FORBIDDEN });
        } else {
          showToast({
            type: "error",
            message: api_error?.globalMessage ?? GENERIC_ERROR,
          });
        }
        return { ok: false };
      }
    },
    [load, showToast],
  );

  return { articles, loading, error, refetch, remove };
}

// Alias con el nombre del plan; no contiene llamadas a hooks, solo referencia.
export const use_articles = useArticles;
