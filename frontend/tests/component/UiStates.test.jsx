import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import Button from "../../src/components/ui/Button.jsx";
import EmptyState from "../../src/components/ui/EmptyState.jsx";
import ErrorState from "../../src/components/ui/ErrorState.jsx";
import Modal from "../../src/components/ui/Modal.jsx";
import Spinner from "../../src/components/ui/Spinner.jsx";

describe("components/ui/Spinner", () => {
  it("renderiza su etiqueta de carga", () => {
    render(<Spinner label="Loading articles..." />);

    expect(screen.getByRole("status")).toHaveTextContent("Loading articles...");
  });
});

describe("components/ui/EmptyState", () => {
  it("renderiza título, mensaje y acción", () => {
    render(
      <EmptyState
        title="No articles yet"
        message="Create the first one."
        action={<Button>New article</Button>}
      />,
    );

    expect(screen.getByRole("heading", { name: "No articles yet" })).toBeInTheDocument();
    expect(screen.getByText("Create the first one.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New article" })).toBeInTheDocument();
  });
});

describe("components/ui/ErrorState", () => {
  it("renderiza título y mensaje", () => {
    render(<ErrorState title="Could not load" message="Please try again." />);

    expect(screen.getByRole("heading", { name: "Could not load" })).toBeInTheDocument();
    expect(screen.getByText("Please try again.")).toBeInTheDocument();
  });

  it("dispara el reintento al pulsar el botón", async () => {
    const user = userEvent.setup();
    const on_retry = vi.fn();

    render(<ErrorState title="Could not load" message="Please try again." onRetry={on_retry} />);
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(on_retry).toHaveBeenCalledTimes(1);
  });
});

describe("components/ui/Modal", () => {
  it("no renderiza nada cuando está cerrado", () => {
    const { container } = render(
      <Modal open={false} title="Title" onClose={() => {}}>
        Body
      </Modal>,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renderiza título y contenido, y cierra con el botón", async () => {
    const user = userEvent.setup();
    const on_close = vi.fn();

    render(
      <Modal open title="Confirm" onClose={on_close}>
        Body text
      </Modal>,
    );

    expect(screen.getByRole("dialog", { name: "Confirm" })).toBeInTheDocument();
    expect(screen.getByText("Body text")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close" }));

    expect(on_close).toHaveBeenCalledTimes(1);
  });
});
