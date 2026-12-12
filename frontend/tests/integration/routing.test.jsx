import { act, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import client from "../../src/api/client.js";
import { AppRoutes } from "../../src/App.jsx";
import { AuthProvider } from "../../src/context/AuthContext.jsx";
import { ToastProvider } from "../../src/context/ToastContext.jsx";
import { SESSION_EXPIRED } from "../../src/utils/messages.js";
import { get_token, set_token } from "../../src/utils/storage.js";
import { server } from "../msw/server.js";

// JWT con payload legible (sin firma real) para sembrar sesiones en las pruebas.
function make_token(claims) {
  const encode = (value) =>
    globalThis
      .btoa(JSON.stringify(value))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(claims)}.signature`;
}

function valid_token(overrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  return make_token({
    sub: "1",
    username: "user01AB",
    role: "USER",
    exp: now + 3600,
    ...overrides,
  });
}

function render_app(initial_entry = "/") {
  return render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initial_entry]}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  server.use(http.get(/\/articles$/, () => HttpResponse.json([])));
});

afterEach(() => {
  window.localStorage.clear();
});

describe("integration/routing", () => {
  it("redirige a un invitado de /admin a login con aviso de sesión", async () => {
    render_app("/admin");

    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
    expect(screen.getByText(SESSION_EXPIRED)).toBeInTheDocument();
  });

  it("redirige a un USER autenticado de /admin al inicio", async () => {
    set_token(valid_token({ role: "USER" }));

    render_app("/admin");

    expect(await screen.findByText("No articles yet")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Admin dashboard" })).not.toBeInTheDocument();
  });

  it("permite a un ADMIN llegar al dashboard", async () => {
    set_token(valid_token({ sub: "2", username: "root01AB", role: "ADMIN" }));
    server.use(
      http.get(/\/users$/, () =>
        HttpResponse.json([
          {
            id: 1,
            username: "alice",
            email: "alice@example.com",
            role: "USER",
          },
        ]),
      ),
    );

    render_app("/admin");

    expect(await screen.findByRole("heading", { name: "Admin dashboard" })).toBeInTheDocument();
    expect(await screen.findByText("alice")).toBeInTheDocument();
  });

  it("muestra NotFoundPage en una ruta desconocida", async () => {
    render_app("/does-not-exist");

    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });

  it("un 401 emite session-expired y redirige a login limpiando el token", async () => {
    set_token(valid_token({ role: "USER" }));

    render_app("/");
    expect(await screen.findByText("No articles yet")).toBeInTheDocument();

    server.use(
      http.get(/\/articles$/, () =>
        HttpResponse.json(
          { detail: "Session expired.", code: "invalid_credentials" },
          { status: 401 },
        ),
      ),
    );

    await act(async () => {
      await client.get("/articles").catch(() => {});
    });

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument(),
    );
    expect(screen.getByText(SESSION_EXPIRED)).toBeInTheDocument();
    expect(get_token()).toBeNull();
  });
});
