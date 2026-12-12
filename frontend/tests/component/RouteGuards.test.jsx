import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import RequireAdmin from "../../src/components/features/admin/RequireAdmin.jsx";
import LoginPage from "../../src/pages/LoginPage.jsx";
import RegisterPage from "../../src/pages/RegisterPage.jsx";
import GuestRoute from "../../src/routes/GuestRoute.jsx";
import ProtectedRoute from "../../src/routes/ProtectedRoute.jsx";

const { auth_state } = vi.hoisted(() => ({
  auth_state: { isAuthenticated: false, isAdmin: false },
}));

vi.mock("../../src/context/AuthContext.jsx", () => ({
  useAuthContext: () => auth_state,
}));

// Muestra el destino de la redirección para poder inspeccionarlo.
function LoginProbe() {
  const location = useLocation();
  return (
    <div>
      <p>Login page</p>
      <p>search: {location.search}</p>
      <p>from: {location.state?.from ?? ""}</p>
    </div>
  );
}

function HomeProbe() {
  return <p>Home page</p>;
}

beforeEach(() => {
  auth_state.isAuthenticated = false;
  auth_state.isAdmin = false;
});

describe("routes/ProtectedRoute", () => {
  it("sin sesión redirige a login con el motivo y la ruta de origen", () => {
    render(
      <MemoryRouter initialEntries={["/articles/new"]}>
        <Routes>
          <Route
            path="/articles/new"
            element={
              <ProtectedRoute>
                <p>Protected content</p>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginProbe />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.getByText("search: ?reason=session_expired")).toBeInTheDocument();
    expect(screen.getByText("from: /articles/new")).toBeInTheDocument();
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
  });

  it("con sesión renderiza el contenido", () => {
    auth_state.isAuthenticated = true;
    render(
      <MemoryRouter initialEntries={["/articles/new"]}>
        <Routes>
          <Route
            path="/articles/new"
            element={
              <ProtectedRoute>
                <p>Protected content</p>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Protected content")).toBeInTheDocument();
  });
});

describe("routes/GuestRoute", () => {
  it("sin sesión renderiza el contenido", () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route
            path="/login"
            element={
              <GuestRoute>
                <p>Guest content</p>
              </GuestRoute>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Guest content")).toBeInTheDocument();
  });

  it("con sesión redirige al inicio", () => {
    auth_state.isAuthenticated = true;
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route
            path="/login"
            element={
              <GuestRoute>
                <p>Guest content</p>
              </GuestRoute>
            }
          />
          <Route path="/" element={<HomeProbe />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Home page")).toBeInTheDocument();
    expect(screen.queryByText("Guest content")).not.toBeInTheDocument();
  });
});

describe("components/features/admin/RequireAdmin", () => {
  it("sin sesión redirige a login con el motivo", () => {
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <p>Dashboard</p>
              </RequireAdmin>
            }
          />
          <Route path="/login" element={<LoginProbe />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("search: ?reason=session_expired")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
  });

  it("un usuario autenticado sin rol ADMIN vuelve al inicio sin ver el panel", () => {
    auth_state.isAuthenticated = true;
    auth_state.isAdmin = false;
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <p>Dashboard</p>
              </RequireAdmin>
            }
          />
          <Route path="/" element={<HomeProbe />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Home page")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
  });

  it("un ADMIN renderiza el contenido", () => {
    auth_state.isAuthenticated = true;
    auth_state.isAdmin = true;
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <p>Dashboard</p>
              </RequireAdmin>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });
});

describe("pages/LoginPage y RegisterPage", () => {
  it("LoginPage monta el formulario de login", () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
    expect(screen.getByLabelText("Identifier")).toBeInTheDocument();
  });

  it("RegisterPage monta el formulario de registro", () => {
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Create account" })).toBeInTheDocument();
    expect(screen.getByLabelText("Username")).toBeInTheDocument();
  });
});
