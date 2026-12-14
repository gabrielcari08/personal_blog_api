import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import client from "../../src/api/client.js";
import { AppRoutes } from "../../src/App.jsx";
import { AuthProvider } from "../../src/context/AuthContext.jsx";
import { ToastProvider } from "../../src/context/ToastContext.jsx";
import { REGISTER_SUCCESS, SESSION_EXPIRED } from "../../src/utils/messages.js";
import { get_token } from "../../src/utils/storage.js";
import { server } from "../msw/server.js";
import { session_expired_handler } from "../msw/handlers.js";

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

function expect_guest_navbar() {
  expect(screen.getByRole("link", { name: "Login" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Register" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /log\s?out/i })).not.toBeInTheDocument();
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  window.localStorage.clear();
});

describe("integration/auth_flow", () => {
  it("registro, login, recarga, logout y expiración de sesión", async () => {
    const user = userEvent.setup();
    const { unmount } = render_app("/register");

    // 1. Registro -> login con confirmación y sin abrir sesión.
    await user.type(screen.getByLabelText("Username"), "author01");
    await user.type(screen.getByLabelText("Email"), "author@example.com");
    await user.type(screen.getByLabelText("Password"), "secret12");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText(REGISTER_SUCCESS)).toBeInTheDocument();
    expect(get_token()).toBeNull();
    expect_guest_navbar();

    // 2. Login -> sesión persistida en localStorage y vuelta a la lista.
    await user.type(screen.getByLabelText("Identifier"), "author01");
    await user.type(screen.getByLabelText("Password"), "secret12");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("No articles yet")).toBeInTheDocument();
    expect(get_token()).not.toBeNull();
    expect(screen.getByText("@author01")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();

    // 3. Recarga simulada: la sesión sobrevive leyendo el token guardado.
    unmount();
    render_app("/");

    expect(await screen.findByText("No articles yet")).toBeInTheDocument();
    expect(screen.getByText("@author01")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();

    // 4. Logout explícito: borra el token, vuelve a Home y muestra la navbar de invitado.
    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(get_token()).toBeNull();
    expect(screen.queryByText("@author01")).not.toBeInTheDocument();
    expect_guest_navbar();
    expect(screen.queryByText(SESSION_EXPIRED)).not.toBeInTheDocument();

    // 5. Nuevo login para poder probar la expiración de sesión por 401.
    await user.click(screen.getByRole("link", { name: "Login" }));
    await user.type(screen.getByLabelText("Identifier"), "author01");
    await user.type(screen.getByLabelText("Password"), "secret12");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("No articles yet")).toBeInTheDocument();
    expect(get_token()).not.toBeNull();

    // 6. Un 401 fuera del login limpia la sesión y redirige con aviso.
    server.use(session_expired_handler);

    await act(async () => {
      await client.get("/articles").catch(() => {});
    });

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument(),
    );
    expect(screen.getByText(SESSION_EXPIRED)).toBeInTheDocument();
    expect(get_token()).toBeNull();
    expect_guest_navbar();
  });
});
