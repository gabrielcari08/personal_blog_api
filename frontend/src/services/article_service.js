import client from "../api/client.js";

/**
 * Construye el cuerpo de mutación con solo los campos editables (BR-12).
 * Nunca incluye autor ni fecha de creación.
 * @param {import("../types/models.js").ArticleFormState | null | undefined} payload
 * @returns {{ title: string | undefined, text: string | undefined }}
 */
function pick_article_fields(payload) {
  const { title, text } = payload ?? {};
  return { title, text };
}

/**
 * Lista pública de artículos, ya ordenada por el backend (más reciente primero).
 * @returns {Promise<import("../types/models.js").Article[]>}
 */
export async function getAll() {
  const response = await client.get("/articles");
  return response.data;
}

/**
 * Obtiene un artículo público por id.
 * @param {number | string} id
 * @returns {Promise<import("../types/models.js").Article>}
 */
export async function getById(id) {
  const response = await client.get(`/articles/${id}`);
  return response.data;
}

/**
 * Crea un artículo autenticado.
 * @param {import("../types/models.js").ArticleFormState} payload
 * @returns {Promise<import("../types/models.js").Article>}
 */
export async function create(payload) {
  const response = await client.post("/articles", pick_article_fields(payload));
  return response.data;
}

/**
 * Reemplaza título y texto de un artículo autenticado.
 * @param {number | string} id
 * @param {import("../types/models.js").ArticleFormState} payload
 * @returns {Promise<import("../types/models.js").Article>}
 */
export async function update(id, payload) {
  const response = await client.put(`/articles/${id}`, pick_article_fields(payload));
  return response.data;
}

/**
 * Elimina un artículo autenticado. El backend responde 204.
 * @param {number | string} id
 * @returns {Promise<void>}
 */
export async function remove(id) {
  await client.delete(`/articles/${id}`);
}
