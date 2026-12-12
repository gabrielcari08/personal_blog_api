import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Navbar from "../../src/components/layout/Navbar.jsx";

const { auth_state } = vi.hoisted(() => ({
  auth_state: { isAuthenticated: false, isAdmin: false, user: null },
}));

vi.mock("../../src/context/AuthContext.jsx", () => ({
  useAuthContext: () => auth_state,
}));

function render_navbar() {
  return render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>,
  );
}

function expect_no_logout() {
  expect(
    screen.queryByRole("button", { name: /log\s*out|sign\s*out|logout|signout/i }),
  ).not.toBeInTheDocument();
  expect(screen.queryByText(/log\s*out|sign\s*out/i)).not.toBeInTheDocument();
}

beforeEach(() => {
  auth_state.isAuthenticated = false;
  auth_state.isAdmin = false;
  auth_state.user = null;
});

describe("components/layout/Navbar", () => {
  it("un invitado ve Home, Login y Register, pero no New article ni Admin", () => {
    render_navbar();

    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Login" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "New article" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect_no_logout();
  });

  it("un USER ve New article pero no Admin ni los accesos de invitado", () => {
    auth_state.isAuthenticated = true;
    auth_state.user = { username: "author01" };
    render_navbar();

    expect(screen.getByRole("link", { name: "New article" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Login" })).not.toBeInTheDocument();
    expect_no_logout();
  });

  it("un ADMIN ve New article y Admin", () => {
    auth_state.isAuthenticated = true;
    auth_state.isAdmin = true;
    auth_state.user = { username: "admin01" };
    render_navbar();

    expect(screen.getByRole("link", { name: "New article" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Admin" })).toBeInTheDocument();
    expect_no_logout();
  });
});
