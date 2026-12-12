import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Button from "../../src/components/ui/Button.jsx";
import FieldError from "../../src/components/ui/FieldError.jsx";
import Input from "../../src/components/ui/Input.jsx";
import Textarea from "../../src/components/ui/Textarea.jsx";

describe("components/ui/Button", () => {
  it("se deshabilita y marca aria-busy mientras carga", () => {
    render(<Button loading>Save</Button>);

    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("aplica clases distintas por variante", () => {
    const { rerender } = render(<Button variant="primary">One</Button>);
    expect(screen.getByRole("button", { name: "One" }).className).toContain("bg-primary");

    rerender(<Button variant="secondary">One</Button>);
    expect(screen.getByRole("button", { name: "One" }).className).toContain("bg-secondary");

    rerender(<Button variant="danger">One</Button>);
    expect(screen.getByRole("button", { name: "One" }).className).toContain("bg-destructive");

    rerender(<Button variant="ghost">One</Button>);
    expect(screen.getByRole("button", { name: "One" }).className).toContain("hover:bg-accent");
  });

  it("usa type button por defecto y respeta disabled", () => {
    render(<Button disabled>Plain</Button>);

    const button = screen.getByRole("button", { name: "Plain" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toBeDisabled();
  });
});

describe("components/ui/FieldError", () => {
  it("no renderiza nada sin mensaje", () => {
    const { container } = render(<FieldError message="" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renderiza el mensaje con role alert", () => {
    render(<FieldError id="x-error" message="Email is required." />);

    expect(screen.getByRole("alert")).toHaveTextContent("Email is required.");
  });
});

describe("components/ui/Input", () => {
  it("muestra el error inline y lo relaciona con el campo", () => {
    render(<Input label="Email" error="Email is required." />);

    const input = screen.getByLabelText("Email");
    const error = screen.getByRole("alert");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(error).toHaveTextContent("Email is required.");
    expect(input).toHaveAttribute("aria-describedby", error.id);
  });

  it("no marca aria-invalid sin error", () => {
    render(<Input label="Email" />);

    expect(screen.getByLabelText("Email")).not.toHaveAttribute("aria-invalid");
  });
});

describe("components/ui/Textarea", () => {
  it("muestra el error inline y lo relaciona con el campo", () => {
    render(<Textarea label="Text" error="text is required" />);

    const textarea = screen.getByLabelText("Text");
    const error = screen.getByRole("alert");

    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(error).toHaveTextContent("text is required");
    expect(textarea).toHaveAttribute("aria-describedby", error.id);
  });
});
