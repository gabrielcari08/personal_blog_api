import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import client from "../../src/api/client.js";
import { AuthProvider, useAuthContext } from "../../src/context/AuthContext.jsx";
import { get_token, set_token } from "../../src/utils/storage.js";
import { server } from "../msw/server.js";

// Construye un JWT sin firma real con los claims indicados.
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

function Probe() {
  const auth = useAuthContext();

  return (
    <div>
      <span data-testid="auth">{auth.isAuthenticated ? "yes" : "no"}</span>
      <span data-testid="admin">{auth.isAdmin ? "yes" : "no"}</span>
      <span data-testid="username">{auth.session?.username ?? ""}</span>
      <button
        type="button"
        onClick={() => {
          auth.login({ identifier: "user01AB", password: "password1" }).catch(() => {});
        }}
      >
        login
      </button>
      <button type="button" onClick={() => auth.logout()}>
        logout
      </button>
    </div>
  );
}

function render_provider() {
  return render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );
}

describe("context/AuthContext", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("un token válido guardado produce una sesión autenticada", () => {
    set_token(valid_token({ role: "ADMIN" }));

    render_provider();

    expect(screen.getByTestId("auth")).toHaveTextContent("yes");
    expect(screen.getByTestId("admin")).toHaveTextContent("yes");
    expect(screen.getByTestId("username")).toHaveTextContent("user01AB");
  });

  it("un token expirado no produce sesión y se limpia", () => {
    const now = Math.floor(Date.now() / 1000);
    set_token(valid_token({ exp: now - 60 }));

    render_provider();

    expect(screen.getByTestId("auth")).toHaveTextContent("no");
    expect(get_token()).toBeNull();
  });

  it("el evento session-expired del cliente limpia la sesión", async () => {
    set_token(valid_token());
    server.use(
      http.get(/\/articles$/, () =>
        HttpResponse.json(
          { detail: "Session expired.", code: "invalid_credentials" },
          { status: 401 },
        ),
      ),
    );

    render_provider();
    expect(screen.getByTestId("auth")).toHaveTextContent("yes");

    await act(async () => {
      await client.get("/articles").catch(() => {});
    });

    expect(screen.getByTestId("auth")).toHaveTextContent("no");
    expect(get_token()).toBeNull();
  });

  it("logout limpia el token guardado y la sesión", () => {
    set_token(valid_token());

    render_provider();
    expect(screen.getByTestId("auth")).toHaveTextContent("yes");

    fireEvent.click(screen.getByRole("button", { name: "logout" }));

    expect(screen.getByTestId("auth")).toHaveTextContent("no");
    expect(screen.getByTestId("username")).toHaveTextContent("");
    expect(get_token()).toBeNull();
  });

  it("login guarda el token y crea la sesión desde los claims", async () => {
    const token = valid_token({
      sub: "9",
      username: "loginuser01",
      role: "USER",
    });
    server.use(
      http.post(/\/users\/login$/, () =>
        HttpResponse.json({ access_token: token, token_type: "bearer" }),
      ),
    );

    render_provider();
    fireEvent.click(screen.getByRole("button", { name: "login" }));

    await waitFor(() => expect(screen.getByTestId("auth")).toHaveTextContent("yes"));
    expect(screen.getByTestId("username")).toHaveTextContent("loginuser01");
    expect(get_token()).toBe(token);
  });
});
