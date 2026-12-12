import client from "../api/client.js";

/**
 * Lista todos los usuarios (solo ADMIN). Dependencia de backend: `GET /users`.
 * @returns {Promise<import("../types/models.js").User[]>}
 */
export async function list() {
  const response = await client.get("/users");
  return response.data;
}

/**
 * Promueve un usuario a ADMIN y devuelve el usuario actualizado.
 * @param {number | string} id
 * @returns {Promise<import("../types/models.js").User>}
 */
export async function promote(id) {
  const response = await client.patch(`/users/${id}/role`, { role: "ADMIN" });
  return response.data;
}
