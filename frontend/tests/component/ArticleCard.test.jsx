import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ArticleCard from "../../src/components/features/article/ArticleCard.jsx";
import ArticleList from "../../src/components/features/article/ArticleList.jsx";
import { can_manage_article } from "../../src/utils/permissions.js";

const { auth_state } = vi.hoisted(() => ({
  auth_state: { session: null },
}));

vi.mock("../../src/context/AuthContext.jsx", () => ({
  useAuthContext: () => auth_state,
}));

const article = {
  id: 10,
  title: "Understanding hooks",
  text: "A sufficiently long body text for the article card.",
  user_id: 2,
  created_at: "2025-03-04T10:00:00Z",
};

const other_article = {
  id: 11,
  title: "Second article",
  text: "Another body text long enough to render.",
  user_id: 5,
  created_at: "2025-03-05T10:00:00Z",
};

function render_card({ session, canManage, onDelete }) {
  auth_state.session = session;
  return render(
    <MemoryRouter>
      <ArticleCard article={article} canManage={canManage} onDelete={onDelete} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  auth_state.session = null;
});

describe("components/features/article/ArticleCard", () => {
  it("un USER que no es dueño no ve controles y muestra Author #id", () => {
    const session = { user_id: 1, role: "USER" };
    render_card({
      session,
      canManage: can_manage_article(article, session),
    });

    expect(screen.getByText("Author #2")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  it("el dueño ve ambos controles, la etiqueta You y puede eliminar", async () => {
    const user = userEvent.setup();
    const on_delete = vi.fn();
    const session = { user_id: 2, role: "USER" };
    const { container } = render_card({
      session,
      canManage: can_manage_article(article, session),
      onDelete: on_delete,
    });

    expect(screen.getByText("You")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute("href", "/articles/10/edit");
    const time = container.querySelector("time");
    expect(time).toHaveAttribute("datetime", article.created_at);
    expect(time.textContent).not.toBe("");

    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(on_delete).toHaveBeenCalledTimes(1);
    expect(on_delete).toHaveBeenCalledWith(article);
  });

  it("un ADMIN ve ambos controles en artículos ajenos", () => {
    const session = { user_id: 99, role: "ADMIN" };
    render_card({
      session,
      canManage: can_manage_article(article, session),
    });

    expect(screen.getByText("Author #2")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });
});

describe("components/features/article/ArticleList", () => {
  it("muestra el estado vacío cuando no hay artículos", () => {
    render(
      <MemoryRouter>
        <ArticleList articles={[]} />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "No articles yet" })).toBeInTheDocument();
  });

  it("muestra el indicador de carga", () => {
    render(
      <MemoryRouter>
        <ArticleList loading articles={[]} />
      </MemoryRouter>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Loading articles...");
  });

  it("renderiza una tarjeta por artículo", () => {
    render(
      <MemoryRouter>
        <ArticleList articles={[article, other_article]} />
      </MemoryRouter>,
    );

    expect(screen.getByText(article.title)).toBeInTheDocument();
    expect(screen.getByText(other_article.title)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });
});
