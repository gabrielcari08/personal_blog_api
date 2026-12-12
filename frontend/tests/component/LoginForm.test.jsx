import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import LoginForm from "../../src/components/features/auth/LoginForm.jsx";
import { INVALID_CREDENTIALS, SESSION_EXPIRED } from "../../src/utils/messages.js";

const { auth_mock } = vi.hoisted(() => ({
  auth_mock: {
    login: vi.fn(),
    loginError: null,
    isSubmitting: false,
  },
}));

vi.mock("../../src/hooks/use_auth.js", () => ({
  useAuth: () => auth_mock,
  use_auth: () => auth_mock,
}));

function render_form(initial_entries) {
  return render(
    <MemoryRouter initialEntries={initial_entries ?? ["/login"]}>
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/articles/new" element={<p>New article page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function fill_credentials(identifier = "author01", password = "secret12") {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Identifier"), identifier);
  await user.type(screen.getByLabelText("Password"), password);
  return user;
}

beforeEach(() => {
  auth_mock.login.mockReset();
  auth_mock.isSubmitting = false;
});

describe("components/features/auth/LoginForm", () => {
  it("bloquea el envío vacío y muestra los campos requeridos", async () => {
    const user = userEvent.setup();
    render_form();

    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(screen.getByText("Identifier is required.")).toBeInTheDocument();
    expect(screen.getByText("Password is required.")).toBeInTheDocument();
    expect(auth_mock.login).not.toHaveBeenCalled();
  });

  it("muestra el mensaje genérico ante credenciales inválidas (BR-6)", async () => {
    auth_mock.login.mockResolvedValue({ global: INVALID_CREDENTIALS });
    render_form();
    const user = await fill_credentials();

    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText(INVALID_CREDENTIALS)).toBeInTheDocument();
    expect(auth_mock.login).toHaveBeenCalledTimes(1);
    expect(auth_mock.login).toHaveBeenCalledWith({
      identifier: "author01",
      password: "secret12",
    });
  });

  it("muestra los errores de campo devueltos por un 400", async () => {
    auth_mock.login.mockResolvedValue({
      fieldErrors: { identifier: "Unknown identifier." },
    });
    render_form();
    const user = await fill_credentials();

    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("Unknown identifier.")).toBeInTheDocument();
    expect(screen.getByLabelText("Identifier")).toHaveAttribute("aria-invalid", "true");
  });

  it("muestra el aviso de sesión caducada con reason=session_expired (BR-9)", () => {
    render_form(["/login?reason=session_expired"]);

    expect(screen.getByText(SESSION_EXPIRED)).toBeInTheDocument();
  });

  it("navega a la ruta de origen tras un login exitoso", async () => {
    auth_mock.login.mockResolvedValue({ ok: true });
    render_form([{ pathname: "/login", state: { from: "/articles/new" } }]);
    const user = await fill_credentials();

    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("New article page")).toBeInTheDocument();
    expect(auth_mock.login).toHaveBeenCalledTimes(1);
  });
});
