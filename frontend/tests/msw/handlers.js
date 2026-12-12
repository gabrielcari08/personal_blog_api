import { http, HttpResponse } from "msw";

// JWT legible (sin firma real) para las respuestas de login de las pruebas.
function make_token(claims) {
  const encode = (value) =>
    globalThis
      .btoa(JSON.stringify(value))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(claims)}.signature`;
}

function now_seconds() {
  return Math.floor(Date.now() / 1000);
}

/**
 * Respuesta 401 genérica para simular la expiración de sesión durante una
 * petición autenticada (el cliente emite `session-expired`).
 */
export const session_expired_handler = http.get(/\/articles$/, () =>
  HttpResponse.json({ detail: "Session expired.", code: "invalid_credentials" }, { status: 401 }),
);

// Almacén en memoria compartido por las pruebas de artículos (T33).
let article_store = [];
let next_article_id = 1;

// Almacén en memoria compartido por las pruebas de administración (T34).
let user_store = [];

/**
 * Reemplaza los artículos del almacén y reinicia el contador de ids.
 * @param {import("../../src/types/models.js").Article[]} [seed]
 */
export function reset_articles(seed = []) {
  article_store = seed.map((article) => ({ ...article }));
  next_article_id =
    article_store.reduce((max, article) => Math.max(max, Number(article.id) || 0), 0) + 1;
}

/**
 * Reemplaza los usuarios del almacén.
 * @param {import("../../src/types/models.js").User[]} [seed]
 */
export function reset_users(seed = []) {
  user_store = seed.map((user) => ({ ...user }));
}

function find_article(id) {
  return article_store.find((article) => String(article.id) === String(id));
}

// Claims del bearer emitido por las pruebas (sin verificar firma).
function claims_from_request(request) {
  const header = request.headers.get("Authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "");
  const payload = token.split(".")[1];

  if (!payload) {
    return null;
  }

  const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");

  try {
    return JSON.parse(globalThis.atob(padded));
  } catch {
    return null;
  }
}

function can_manage(article, claims) {
  if (!claims) {
    return false;
  }
  return claims.role === "ADMIN" || String(claims.sub) === String(article.user_id);
}

function unauthorized() {
  return HttpResponse.json(
    { detail: "Not authenticated.", code: "invalid_credentials" },
    { status: 401 },
  );
}

function forbidden() {
  return HttpResponse.json(
    { detail: "You cannot manage this article.", code: "forbidden" },
    { status: 403 },
  );
}

function not_found() {
  return HttpResponse.json(
    { detail: "Article not found.", code: "article_not_found" },
    { status: 404 },
  );
}

// Manejadores MSW compartidos por las pruebas de integración (T32-T34).
export const handlers = [
  http.post(/\/users\/register$/, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json(
      {
        id: 1,
        username: body.username,
        email: body.email,
        role: "USER",
      },
      { status: 201 },
    );
  }),

  http.post(/\/users\/login$/, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({
      access_token: make_token({
        sub: "1",
        username: body.identifier,
        role: "USER",
        exp: now_seconds() + 3600,
      }),
      token_type: "bearer",
    });
  }),

  http.get(/\/articles$/, () => HttpResponse.json(article_store)),

  http.get(/\/articles\/([^/]+)$/, ({ params }) => {
    const article = find_article(params[0]);
    return article ? HttpResponse.json(article) : not_found();
  }),

  http.post(/\/articles$/, async ({ request }) => {
    const claims = claims_from_request(request);
    if (!claims) {
      return unauthorized();
    }

    const body = await request.json();
    const created = {
      id: next_article_id,
      title: body.title,
      text: body.text,
      user_id: Number(claims.sub),
      created_at: new Date().toISOString(),
    };
    next_article_id += 1;
    article_store = [created, ...article_store];
    return HttpResponse.json(created, { status: 201 });
  }),

  http.put(/\/articles\/([^/]+)$/, async ({ request, params }) => {
    const claims = claims_from_request(request);
    if (!claims) {
      return unauthorized();
    }

    const article = find_article(params[0]);
    if (!article) {
      return not_found();
    }
    if (!can_manage(article, claims)) {
      return forbidden();
    }

    const body = await request.json();
    const updated = { ...article, title: body.title, text: body.text };
    article_store = article_store.map((item) =>
      String(item.id) === String(updated.id) ? updated : item,
    );
    return HttpResponse.json(updated);
  }),

  http.delete(/\/articles\/([^/]+)$/, ({ request, params }) => {
    const claims = claims_from_request(request);
    if (!claims) {
      return unauthorized();
    }

    const article = find_article(params[0]);
    if (!article) {
      return not_found();
    }
    if (!can_manage(article, claims)) {
      return forbidden();
    }

    article_store = article_store.filter((item) => String(item.id) !== String(article.id));
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(/\/users$/, ({ request }) => {
    const claims = claims_from_request(request);
    if (!claims) {
      return unauthorized();
    }
    if (claims.role !== "ADMIN") {
      return forbidden();
    }
    return HttpResponse.json(user_store);
  }),

  http.patch(/\/users\/([^/]+)\/role$/, async ({ request, params }) => {
    const claims = claims_from_request(request);
    if (!claims) {
      return unauthorized();
    }
    if (claims.role !== "ADMIN") {
      return forbidden();
    }

    const user = user_store.find((item) => String(item.id) === String(params[0]));
    if (!user) {
      return HttpResponse.json(
        { detail: "User not found.", code: "user_not_found" },
        { status: 404 },
      );
    }

    const body = await request.json();
    const updated = { ...user, role: body.role };
    user_store = user_store.map((item) =>
      String(item.id) === String(updated.id) ? updated : item,
    );
    return HttpResponse.json(updated);
  }),
];
