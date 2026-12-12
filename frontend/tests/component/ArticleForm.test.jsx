import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ArticleDetail from "../../src/components/features/article/ArticleDetail.jsx";
import ArticleForm from "../../src/components/features/article/ArticleForm.jsx";

const { auth_state } = vi.hoisted(() => ({
  auth_state: { session: null },
}));

vi.mock("../../src/context/AuthContext.jsx", () => ({
  useAuthContext: () => auth_state,
}));

const article = {
  id: 7,
  title: "A valid title here",
  text: "A valid body text that is long enough.",
  user_id: 3,
  created_at: "2025-02-01T12:00:00Z",
};

function render_detail(props = {}) {
  return render(
    <MemoryRouter>
      <ArticleDetail article={article} {...props} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  auth_state.session = null;
});

describe("components/features/article/ArticleForm", () => {
  it("muestra los mensajes exactos de title y text inline", () => {
    render(
      <ArticleForm
        initialValues={{ title: "", text: "" }}
        fieldErrors={{
          title: "title must be 8-20 characters",
          text: "text is required",
        }}
      />,
    );

    expect(screen.getByText("title must be 8-20 characters")).toBeInTheDocument();
    expect(screen.getByText("text is required")).toBeInTheDocument();
    expect(screen.getByLabelText("Title")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Text")).toHaveAttribute("aria-invalid", "true");
  });

  it("no ofrece campos de autor ni de fecha de creación (BR-12)", () => {
    render(<ArticleForm initialValues={{ title: article.title, text: article.text }} />);

    expect(screen.getByLabelText("Title")).toBeInTheDocument();
    expect(screen.getByLabelText("Text")).toBeInTheDocument();
    expect(screen.getAllByRole("textbox")).toHaveLength(2);
    expect(screen.queryByLabelText(/author/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/created/i)).not.toBeInTheDocument();
  });

  it("envía los valores actuales al hacer submit", async () => {
    const user = userEvent.setup();
    const on_submit = vi.fn();

    render(
      <ArticleForm
        initialValues={{ title: article.title, text: article.text }}
        onSubmit={on_submit}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Save article" }));

    expect(on_submit).toHaveBeenCalledTimes(1);
    expect(on_submit).toHaveBeenCalledWith({
      title: article.title,
      text: article.text,
    });
  });
});

describe("components/features/article/ArticleDetail", () => {
  it("renderiza título, texto, autor y fecha", () => {
    auth_state.session = { user_id: 3, role: "USER" };
    const { container } = render_detail({ canManage: true });

    expect(screen.getByRole("heading", { name: article.title })).toBeInTheDocument();
    expect(screen.getByText(article.text)).toBeInTheDocument();
    expect(screen.getByText("You")).toBeInTheDocument();
    expect(container.querySelector("time")).toHaveAttribute("datetime", article.created_at);
  });

  it("oculta los controles cuando no se puede gestionar", () => {
    auth_state.session = { user_id: 1, role: "USER" };
    render_detail({ canManage: false });

    expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    expect(screen.getByText("Author #3")).toBeInTheDocument();
  });

  it("elimina de inmediato sin diálogo de confirmación (BR-11)", async () => {
    const user = userEvent.setup();
    const remove = vi.fn();
    const confirm_spy = vi.spyOn(window, "confirm");

    auth_state.session = { user_id: 3, role: "USER" };
    render_detail({ canManage: true, onDelete: remove });

    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(remove).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledWith(article);
    expect(confirm_spy).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    confirm_spy.mockRestore();
  });
});
