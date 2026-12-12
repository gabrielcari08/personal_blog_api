import { act, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { AuthProvider } from "../../src/context/AuthContext.jsx";
import { useAuth } from "../../src/hooks/use_auth.js";
import { GENERIC_ERROR, INVALID_CREDENTIALS } from "../../src/utils/messages.js";
import { get_token } from "../../src/utils/storage.js";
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

function wrapper({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe("hooks/use_auth", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("login valida los campos requeridos antes de llamar al backend", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    let response;
    await act(async () => {
      response = await result.current.login({});
    });

    expect(response).toEqual({
      fieldErrors: {
        identifier: "Identifier is required.",
        password: "Password is required.",
      },
    });
    expect(result.current.loginError).toBeNull();
  });

  it("login 401 devuelve un global genérico y lo expone en loginError", async () => {
    server.use(
      http.post(/\/users\/login$/, () =>
        HttpResponse.json(
          { detail: "Invalid credentials.", code: "invalid_credentials" },
          { status: 401 },
        ),
      ),
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    let response;
    await act(async () => {
      response = await result.current.login({
        identifier: "user01AB",
        password: "wrong-pass",
      });
    });

    expect(response).toEqual({ global: INVALID_CREDENTIALS });
    expect(result.current.loginError).toBe(INVALID_CREDENTIALS);
  });

  it("login 400 devuelve los fieldErrors mapeados por el cliente", async () => {
    server.use(
      http.post(/\/users\/login$/, () =>
        HttpResponse.json(
          { detail: "Password must be 8-20 characters.", code: "validation_error" },
          { status: 400 },
        ),
      ),
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    let response;
    await act(async () => {
      response = await result.current.login({
        identifier: "user01AB",
        password: "short",
      });
    });

    expect(response).toEqual({
      fieldErrors: { password: "Password must be 8-20 characters." },
    });
  });

  it("login con error de servidor devuelve el global genérico", async () => {
    server.use(
      http.post(/\/users\/login$/, () => HttpResponse.json({ detail: "boom" }, { status: 500 })),
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    let response;
    await act(async () => {
      response = await result.current.login({
        identifier: "user01AB",
        password: "password1",
      });
    });

    expect(response).toEqual({ global: GENERIC_ERROR });
  });

  it("login exitoso devuelve ok y abre la sesión", async () => {
    const token = valid_token({ sub: "7", username: "loginuser01" });
    server.use(
      http.post(/\/users\/login$/, () =>
        HttpResponse.json({ access_token: token, token_type: "bearer" }),
      ),
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    let response;
    await act(async () => {
      response = await result.current.login({
        identifier: "loginuser01",
        password: "password1",
      });
    });

    expect(response).toEqual({ ok: true });
    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
    expect(get_token()).toBe(token);
  });

  it("register valida los campos antes de llamar al backend", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    let response;
    await act(async () => {
      response = await result.current.register({});
    });

    expect(response).toEqual({
      fieldErrors: {
        username: "Username is required.",
        email: "Email is required.",
        password: "Password is required.",
      },
    });
  });

  it("register 409 mapea el duplicado al campo correspondiente", async () => {
    server.use(
      http.post(/\/users\/register$/, () =>
        HttpResponse.json(
          { detail: "Username already registered.", code: "duplicate_username" },
          { status: 409 },
        ),
      ),
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    let response;
    await act(async () => {
      response = await result.current.register({
        username: "user01AB",
        email: "user@mail.com",
        password: "password1",
      });
    });

    expect(response).toEqual({
      fieldErrors: { username: "Username already registered." },
    });
  });

  it("register exitoso devuelve ok sin guardar token ni abrir sesión", async () => {
    server.use(
      http.post(/\/users\/register$/, () =>
        HttpResponse.json(
          { id: 1, username: "user01AB", email: "user@mail.com", role: "USER" },
          { status: 201 },
        ),
      ),
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    let response;
    await act(async () => {
      response = await result.current.register({
        username: "user01AB",
        email: "user@mail.com",
        password: "password1",
      });
    });

    expect(response).toEqual({ ok: true });
    expect(get_token()).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });
});
