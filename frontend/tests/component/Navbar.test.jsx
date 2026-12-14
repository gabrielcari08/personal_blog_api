import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Navbar from "../../src/components/layout/Navbar.jsx";

const { auth_state } = vi.hoisted(() => ({
  auth_state: {
    isAuthenticated: false,
    isAdmin: false,
    user: null,
    logout: vi.fn(),
  },
}));

vi.mock("../../src/context/AuthContext.jsx", () => ({
  useAuthContext: () => auth_state,
}));

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="location">{location.pathname}</span>;
}

function render_navbar(initial_entry = "/") {
  return render(
    <MemoryRouter initialEntries={[initial_entry]}>
      <Navbar />
      <LocationProbe />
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
  auth_state.logout = vi.fn();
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

  it("un USER ve New article y Log out, pero no Admin ni los accesos de invitado", async () => {
    const user = userEvent.setup();
    auth_state.isAuthenticated = true;
    auth_state.user = { username: "author01" };
    render_navbar("/admin");

    expect(screen.getByRole("link", { name: "New article" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Login" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(auth_state.logout).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("location")).toHaveTextContent("/");
  });

  it("un ADMIN ve New article, Admin y Log out", () => {
    auth_state.isAuthenticated = true;
    auth_state.isAdmin = true;
    auth_state.user = { username: "admin01" };
    render_navbar();

    expect(screen.getByRole("link", { name: "New article" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Admin" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });
});
