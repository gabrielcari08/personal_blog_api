import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import UserTable from "../../src/components/features/admin/UserTable.jsx";

const users = [
  {
    id: 1,
    username: "alice",
    email: "alice@example.com",
    role: "USER",
  },
  {
    id: 2,
    username: "root",
    email: "root@example.com",
    role: "ADMIN",
  },
];

describe("components/features/admin/UserTable", () => {
  it("lista username, email y rol de cada usuario", () => {
    render(<UserTable users={users} />);

    expect(screen.getByText("alice")).toBeInTheDocument();
    expect(screen.getByText("alice@example.com")).toBeInTheDocument();
    expect(screen.getByText("USER")).toBeInTheDocument();

    expect(screen.getByText("root")).toBeInTheDocument();
    expect(screen.getByText("root@example.com")).toBeInTheDocument();
    expect(screen.getByText("ADMIN")).toBeInTheDocument();
  });

  it("solo ofrece promover en filas USER y pasa el id objetivo", async () => {
    const user = userEvent.setup();
    const on_promote = vi.fn();

    render(<UserTable users={users} onPromote={on_promote} />);

    expect(screen.queryByRole("button", { name: "Promote root" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Promote alice" }));

    expect(on_promote).toHaveBeenCalledTimes(1);
    expect(on_promote).toHaveBeenCalledWith(1);
  });

  it("mantiene el botón en carga para el usuario en promoción", () => {
    render(<UserTable users={users} promotingId={1} />);

    const button = screen.getByRole("button", { name: "Promote alice" });

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("muestra el estado de carga", () => {
    render(<UserTable loading />);

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Loading users...")).toBeInTheDocument();
  });

  it("muestra el estado vacío", () => {
    render(<UserTable users={[]} />);

    expect(screen.getByText("No users yet")).toBeInTheDocument();
  });

  it("muestra el estado de error con reintento", async () => {
    const user = userEvent.setup();
    const on_retry = vi.fn();

    render(<UserTable error="You do not have permission." onRetry={on_retry} />);

    expect(screen.getByRole("alert")).toHaveTextContent("You do not have permission.");

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(on_retry).toHaveBeenCalledTimes(1);
  });
});
