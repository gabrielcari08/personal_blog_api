import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { AppRoutes } from "../../src/App.jsx";
import { AuthProvider } from "../../src/context/AuthContext.jsx";
import { ToastProvider } from "../../src/context/ToastContext.jsx";
import { FORBIDDEN, USER_PROMOTED } from "../../src/utils/messages.js";
import { set_token } from "../../src/utils/storage.js";
import { reset_articles, reset_users } from "../msw/handlers.js";
import { server } from "../msw/server.js";

function make_token(claims) {
  const encode = (value) =>
    globalThis
      .btoa(JSON.stringify(value))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(claims)}.signature`;
}

function token(overrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  return make_token({
    sub: "9",
    username: "root01AB",
    role: "ADMIN",
    exp: now + 3600,
    ...overrides,
  });
}

const alice = {
  id: 1,
  username: "alice",
  email: "alice@example.com",
  role: "USER",
};

const root = {
  id: 2,
  username: "root",
  email: "root@example.com",
  role: "ADMIN",
};

function render_app(initial_entry = "/admin") {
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
  reset_articles();
  reset_users();
});

afterEach(() => {
  window.localStorage.clear();
});

describe("integration/admin_promote", () => {
  it("redirige a un no-ADMIN fuera de /admin y no muestra el acceso", async () => {
    set_token(token({ sub: "1", role: "USER" }));

    render_app("/admin");

    expect(await screen.findByText("No articles yet")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Admin dashboard" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
  });

  it("lista usuarios y promueve un USER a ADMIN con USER_PROMOTED", async () => {
    const user = userEvent.setup();
    reset_users([alice, root]);
    set_token(token());

    render_app("/admin");

    expect(await screen.findByText("alice")).toBeInTheDocument();
    expect(screen.getByText("root")).toBeInTheDocument();
    expect(screen.getAllByText("ADMIN")).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "Promote alice" }));

    expect(await screen.findByText(USER_PROMOTED)).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Promote alice" })).not.toBeInTheDocument(),
    );
    expect(screen.getAllByText("ADMIN")).toHaveLength(2);
    expect(screen.queryByText("USER")).not.toBeInTheDocument();
  });

  it("un 403 al promover muestra el error y deja la fila sin cambios", async () => {
    const user = userEvent.setup();
    reset_users([alice]);
    set_token(token());
    server.use(
      http.patch(/\/users\/([^/]+)\/role$/, () =>
        HttpResponse.json(
          { detail: "You cannot promote users.", code: "forbidden" },
          { status: 403 },
        ),
      ),
    );

    render_app("/admin");

    expect(await screen.findByText("alice")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Promote alice" }));

    expect(await screen.findByText(FORBIDDEN)).toBeInTheDocument();
    expect(screen.getByText("USER")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Promote alice" })).toBeInTheDocument();
  });
});
