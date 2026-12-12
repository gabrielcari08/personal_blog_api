import client from "../api/client.js";

/**
 * Registra un usuario nuevo. El backend no emite token en este paso (BR-7).
 * @param {import("../types/models.js").RegisterFormState} payload
 * @returns {Promise<import("../types/models.js").User>}
 */
export async function register(payload) {
  const response = await client.post("/users/register", payload);
  return response.data;
}

/**
 * Inicia sesión y devuelve el token emitido por el backend.
 * El 401 de login se maneja inline, por eso no dispara `session-expired`.
 * @param {import("../types/models.js").LoginFormState} payload
 * @returns {Promise<import("../types/models.js").LoginResult>}
 */
export async function login(payload) {
  const response = await client.post("/users/login", payload, {
    skip_session_expired: true,
  });
  return response.data;
}
