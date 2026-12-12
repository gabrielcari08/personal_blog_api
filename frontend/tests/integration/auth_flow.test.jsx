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

function expect_no_logout() {
  expect(screen.queryByRole("button", { name: /log\s?out|sign out/i })).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /log\s?out|sign out/i })).not.toBeInTheDocument();
  expect(screen.queryByText(/log\s?out|sign out/i)).not.toBeInTheDocument();
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  window.localStorage.clear();
});

describe("integration/auth_flow", () => {
  it("registro, login, recarga y expiración de sesión sin logout", async () => {
    const user = userEvent.setup();
    const { unmount } = render_app("/register");

    // 1. Registro -> login con confirmación y sin abrir sesión.
    await user.type(screen.getByLabelText("Username"), "author01");
    await user.type(screen.getByLabelText("Email"), "author@example.com");
    await user.type(screen.getByLabelText("Password"), "secret12");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText(REGISTER_SUCCESS)).toBeInTheDocument();
    expect(get_token()).toBeNull();
    expect_no_logout();

    // 2. Login -> sesión persistida en localStorage y vuelta a la lista.
    await user.type(screen.getByLabelText("Identifier"), "author01");
    await user.type(screen.getByLabelText("Password"), "secret12");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("No articles yet")).toBeInTheDocument();
    expect(get_token()).not.toBeNull();
    expect(screen.getByText("@author01")).toBeInTheDocument();
    expect_no_logout();

    // 3. Recarga simulada: la sesión sobrevive leyendo el token guardado.
    unmount();
    render_app("/");

    expect(await screen.findByText("No articles yet")).toBeInTheDocument();
    expect(screen.getByText("@author01")).toBeInTheDocument();
    expect_no_logout();

    // 4. Un 401 fuera del login limpia la sesión y redirige con aviso.
    server.use(session_expired_handler);

    await act(async () => {
      await client.get("/articles").catch(() => {});
    });

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument(),
    );
    expect(screen.getByText(SESSION_EXPIRED)).toBeInTheDocument();
    expect(get_token()).toBeNull();
    expect_no_logout();
  });
});
