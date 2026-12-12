import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ToastProvider, useToast } from "../../src/context/ToastContext.jsx";

// Sonda mínima para disparar avisos desde un botón.
function Probe() {
  const { showToast } = useToast();

  return (
    <div>
      <button
        type="button"
        onClick={() => showToast({ type: "success", message: "Article created." })}
      >
        success
      </button>
      <button
        type="button"
        onClick={() => showToast({ type: "error", message: "Something went wrong." })}
      >
        error
      </button>
    </div>
  );
}

function render_probe() {
  return render(
    <ToastProvider>
      <Probe />
    </ToastProvider>,
  );
}

describe("components/ui/Toast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("muestra el mensaje al llamar showToast", () => {
    render_probe();

    fireEvent.click(screen.getByRole("button", { name: "success" }));

    expect(screen.getByText("Article created.")).toBeInTheDocument();
  });

  it("desaparece tras el timeout de auto-cierre", () => {
    vi.useFakeTimers();
    render_probe();

    fireEvent.click(screen.getByRole("button", { name: "success" }));
    expect(screen.getByText("Article created.")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(4000);
    });

    expect(screen.queryByText("Article created.")).not.toBeInTheDocument();
  });

  it("apila varios toasts en la región de avisos", () => {
    render_probe();

    fireEvent.click(screen.getByRole("button", { name: "success" }));
    fireEvent.click(screen.getByRole("button", { name: "error" }));

    expect(screen.getByText("Article created.")).toBeInTheDocument();
    expect(screen.getByText("Something went wrong.")).toBeInTheDocument();

    const region = screen.getByRole("region", { name: "Notifications" });
    expect(region.children).toHaveLength(2);
  });
});
