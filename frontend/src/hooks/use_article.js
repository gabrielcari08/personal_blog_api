import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useToast } from "../context/ToastContext.jsx";
import * as article_service from "../services/article_service.js";
import {
  ARTICLE_CREATED,
  ARTICLE_DELETED,
  ARTICLE_NOT_FOUND,
  ARTICLE_UPDATED,
  FORBIDDEN,
  GENERIC_ERROR,
} from "../utils/messages.js";
import { validate_article } from "../utils/validators.js";

// Mensaje no técnico para fallos inesperados (BR-18).
function error_message(api_error) {
  return api_error?.globalMessage ?? GENERIC_ERROR;
}

/**
 * Estado de un artículo y sus mutaciones (plan §5.8).
 * Las acciones muestran toast y navegan; el backend es la autoridad final.
 * @param {number | string | null | undefined} [id]
 * @returns {{
 *   article: import("../types/models.js").Article | null,
 *   loading: boolean,
 *   error: string | null,
 *   create: (payload: import("../types/models.js").ArticleFormState) => Promise<object>,
 *   update: (payload: import("../types/models.js").ArticleFormState) => Promise<object>,
 *   remove: () => Promise<object>,
 *   isSubmitting: boolean
 * }}
 */
export function useArticle(id) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [article, set_article] = useState(null);
  const [loading, set_loading] = useState(id != null);
  const [error, set_error] = useState(null);
  const [is_submitting, set_is_submitting] = useState(false);

  useEffect(() => {
    if (id == null) {
      return undefined;
    }

    let cancelled = false;
    article_service
      .getById(id)
      .then((data) => {
        if (!cancelled) {
          set_article(data);
          set_error(null);
        }
      })
      .catch((api_error) => {
        if (!cancelled) {
          set_article(null);
          set_error(
            api_error?.code === "article_not_found" ? ARTICLE_NOT_FOUND : error_message(api_error),
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          set_loading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const create = useCallback(
    async (payload) => {
      const client_errors = validate_article(payload);
      if (Object.keys(client_errors).length > 0) {
        return { fieldErrors: client_errors };
      }

      set_is_submitting(true);
      try {
        const created = await article_service.create(payload);
        showToast({ type: "success", message: ARTICLE_CREATED });
        navigate("/", { replace: true });
        return { ok: true, article: created };
      } catch (api_error) {
        const field_errors = api_error?.fieldErrors ?? {};
        if (api_error?.status === 400 && Object.keys(field_errors).length > 0) {
          return { fieldErrors: field_errors };
        }
        return { global: error_message(api_error) };
      } finally {
        set_is_submitting(false);
      }
    },
    [navigate, showToast],
  );

  const update = useCallback(
    async (payload) => {
      if (id == null) {
        return { global: GENERIC_ERROR };
      }

      const client_errors = validate_article(payload);
      if (Object.keys(client_errors).length > 0) {
        return { fieldErrors: client_errors };
      }

      set_is_submitting(true);
      try {
        const updated = await article_service.update(id, payload);
        set_article(updated);
        showToast({ type: "success", message: ARTICLE_UPDATED });
        navigate(`/articles/${id}`, { replace: true });
        return { ok: true, article: updated };
      } catch (api_error) {
        const field_errors = api_error?.fieldErrors ?? {};
        if (api_error?.status === 400 && Object.keys(field_errors).length > 0) {
          return { fieldErrors: field_errors };
        }
        return { global: error_message(api_error) };
      } finally {
        set_is_submitting(false);
      }
    },
    [id, navigate, showToast],
  );

  const remove = useCallback(async () => {
    if (id == null) {
      return { ok: false };
    }

    set_is_submitting(true);
    try {
      await article_service.remove(id);
      showToast({ type: "success", message: ARTICLE_DELETED });
      navigate("/", { replace: true });
      return { ok: true };
    } catch (api_error) {
      if (api_error?.code === "article_not_found") {
        showToast({ type: "error", message: ARTICLE_NOT_FOUND });
      } else if (api_error?.status === 403) {
        showToast({ type: "error", message: FORBIDDEN });
      } else {
        showToast({ type: "error", message: error_message(api_error) });
      }
      return { ok: false };
    } finally {
      set_is_submitting(false);
    }
  }, [id, navigate, showToast]);

  return { article, loading, error, create, update, remove, isSubmitting: is_submitting };
}

// Alias con el nombre del plan; no contiene llamadas a hooks, solo referencia.
export const use_article = useArticle;
