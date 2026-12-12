import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import RegisterForm from "../../src/components/features/auth/RegisterForm.jsx";
import { REGISTER_SUCCESS } from "../../src/utils/messages.js";

const { auth_mock } = vi.hoisted(() => ({
  auth_mock: {
    register: vi.fn(),
    isSubmitting: false,
  },
}));

vi.mock("../../src/hooks/use_auth.js", () => ({
  useAuth: () => auth_mock,
  use_auth: () => auth_mock,
}));

// Expone la confirmación recibida por navegación desde el registro.
function LoginProbe() {
  const location = useLocation();
  return <p>{location.state?.notice ?? "Login page"}</p>;
}

function render_form() {
  return render(
    <MemoryRouter initialEntries={["/register"]}>
      <Routes>
        <Route path="/register" element={<RegisterForm />} />
        <Route path="/login" element={<LoginProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function fill_fields({ username, email, password }) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Username"), username);
  await user.type(screen.getByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), password);
  return user;
}

beforeEach(() => {
  auth_mock.register.mockReset();
  auth_mock.isSubmitting = false;
});

describe("components/features/auth/RegisterForm", () => {
  it("muestra errores inline de longitud y formato sin llamar al registro", async () => {
    render_form();
    const user = await fill_fields({
      username: "short",
      email: "not-an-email",
      password: "short",
    });

    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(screen.getByText("Username must be 8-20 characters.")).toBeInTheDocument();
    expect(screen.getByText("Email must be a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Password must be 8-20 characters.")).toBeInTheDocument();
    expect(auth_mock.register).not.toHaveBeenCalled();
  });

  it("rechaza un username con espacios", async () => {
    render_form();
    const user = await fill_fields({
      username: "bad name1",
      email: "author@example.com",
      password: "secret12",
    });

    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(screen.getByText("Username must not contain whitespace.")).toBeInTheDocument();
    expect(auth_mock.register).not.toHaveBeenCalled();
  });

  it("asigna el duplicado de username al campo username", async () => {
    auth_mock.register.mockResolvedValue({
      fieldErrors: { username: "Username already registered." },
    });
    render_form();
    const user = await fill_fields({
      username: "author01",
      email: "author@example.com",
      password: "secret12",
    });

    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Username already registered.")).toBeInTheDocument();
    expect(screen.getByLabelText("Username")).toHaveAttribute("aria-invalid", "true");
  });

  it("asigna el duplicado de email al campo email", async () => {
    auth_mock.register.mockResolvedValue({
      fieldErrors: { email: "Email already registered." },
    });
    render_form();
    const user = await fill_fields({
      username: "author01",
      email: "author@example.com",
      password: "secret12",
    });

    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Email already registered.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
  });

  it("muestra errores de campo devueltos por un 400", async () => {
    auth_mock.register.mockResolvedValue({
      fieldErrors: { password: "Password is too weak." },
    });
    render_form();
    const user = await fill_fields({
      username: "author01",
      email: "author@example.com",
      password: "secret12",
    });

    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Password is too weak.")).toBeInTheDocument();
  });

  it("navega al login con la confirmación y sin abrir sesión (BR-7)", async () => {
    auth_mock.register.mockResolvedValue({ ok: true });
    render_form();
    const user = await fill_fields({
      username: "author01",
      email: "author@example.com",
      password: "secret12",
    });

    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText(REGISTER_SUCCESS)).toBeInTheDocument();
    expect(auth_mock.register).toHaveBeenCalledTimes(1);
    expect(auth_mock.register).toHaveBeenCalledWith({
      username: "author01",
      email: "author@example.com",
      password: "secret12",
    });
  });
});
