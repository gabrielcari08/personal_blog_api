import axios from "axios";

import { normalize } from "../utils/api_errors.js";
import { decode, is_expired } from "../utils/jwt.js";
import { clear_token, get_token } from "../utils/storage.js";

// Ruta base configurable; Vite inyecta las variables VITE_* en el navegador.
const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || "/api/v1";

// Suscriptores al evento de sesión expirada (los usa AuthContext).
const session_expired_listeners = new Set();

/**
 * Suscribe un oyente al evento `session-expired`.
 * @param {() => void} listener
 * @returns {() => void} Función para cancelar la suscripción.
 */
export function onSessionExpired(listener) {
  session_expired_listeners.add(listener);
  return () => {
    session_expired_listeners.delete(listener);
  };
}

/**
 * Notifica a todos los oyentes sin que un fallo individual corte el resto.
 * @returns {void}
 */
function emit_session_expired() {
  for (const listener of session_expired_listeners) {
    try {
      listener();
    } catch {
      // Un oyente defectuoso no debe impedir que los demás se enteren.
    }
  }
}

/**
 * Indica si la petición es el login, cuyo 401 se resuelve inline en el formulario.
 * @param {import("axios").InternalAxiosRequestConfig | undefined} config
 * @returns {boolean}
 */
function is_login_request(config) {
  if (config?.skip_session_expired === true) {
    return true;
  }
  return /\/users\/login\/?$/.test(config?.url ?? "");
}

// Instancia única: todo el tráfico HTTP pasa por aquí.
const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Adjunta el token solo cuando existe y no está vencido.
client.interceptors.request.use((config) => {
  const token = get_token();
  if (token) {
    const claims = decode(token);
    if (claims && !is_expired(claims)) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Normaliza cualquier fallo; en 401 (salvo login) cierra la sesión local.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0;

    if (status === 401 && !is_login_request(error.config)) {
      clear_token();
      emit_session_expired();
    }

    if (!error.response) {
      throw normalize(0, "network_error", "");
    }

    const body = error.response.data;
    const code = body && typeof body === "object" ? body.code : undefined;
    const detail = body && typeof body === "object" ? body.detail : undefined;

    throw normalize(status, code, detail);
  },
);

export default client;
