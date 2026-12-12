import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import client from "../../src/api/client.js";
import { AppRoutes } from "../../src/App.jsx";
import { AuthProvider } from "../../src/context/AuthContext.jsx";
import { ToastProvider } from "../../src/context/ToastContext.jsx";
import {
  ARTICLE_CREATED,
  ARTICLE_DELETED,
  ARTICLE_UPDATED,
  FORBIDDEN,
} from "../../src/utils/messages.js";
import { get_token, set_token } from "../../src/utils/storage.js";
import { reset_articles } from "../msw/handlers.js";

function make_token(claims) {
  const encode = (value) =>
    globalThis
      .btoa(JSON.stringify(value))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(claims)}.signature`;
}

function user_token(overrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  return make_token({
    sub: "1",
    username: "author01",
    role: "USER",
    exp: now + 3600,
    ...overrides,
  });
}

function article(overrides = {}) {
  return {
    id: 1,
    title: "A stable title",
    text: "A body long enough for reading.",
    user_id: 1,
    created_at: "2025-01-01T10:00:00Z",
    ...overrides,
  };
}

function render_app(initial_entry = "/") {
  return render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initial_entry]}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  reset_articles();
});

afterEach(() => {
  window.localStorage.clear();
});

describe("integration/article_crud", () => {
  it("renderiza la lista pública sin token en el orden del backend", async () => {
    reset_articles([
      article({ id: 2, title: "Newest article" }),
      article({ id: 1, title: "Older article" }),
    ]);

    render_app("/");

    expect(await screen.findByText("Newest article")).toBeInTheDocument();
    expect(screen.getByText("Older article")).toBeInTheDocument();
    expect(get_token()).toBeNull();

    const titles = screen
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);
    expect(titles).toEqual(["Newest article", "Older article"]);

    expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  it("crea un artículo, muestra ARTICLE_CREATED y lo lista", async () => {
    const user = userEvent.setup();
    set_token(user_token());

    render_app("/articles/new");

    await user.type(screen.getByLabelText("Title"), "A created title");
    await user.type(screen.getByLabelText("Text"), "This body has enough characters.");
    await user.click(screen.getByRole("button", { name: "Save article" }));

    expect(await screen.findByText(ARTICLE_CREATED)).toBeInTheDocument();
    expect(await screen.findByText("A created title")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });

  it("edita sin enviar autor ni fecha y conserva la historia", async () => {
    const user = userEvent.setup();
    const original = article({ id: 5, title: "Original title" });
    reset_articles([original]);
    set_token(user_token());

    render_app("/articles/5");

    const time = await waitFor(() => {
      const node = document.querySelector("time");
      expect(node).not.toBeNull();
      return node;
    });
    expect(time).toHaveAttribute("datetime", original.created_at);
    expect(screen.getByText("You")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Edit" }));

    const title_input = await screen.findByLabelText("Title");
    expect(title_input).toHaveValue("Original title");

    await user.clear(title_input);
    await user.type(title_input, "Updated title");
    await user.click(screen.getByRole("button", { name: "Save article" }));

    expect(await screen.findByText(ARTICLE_UPDATED)).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Updated title" })).toBeInTheDocument();
    expect(document.querySelector("time")).toHaveAttribute("datetime", original.created_at);
  });

  it("elimina de inmediato, sin diálogo, y muestra ARTICLE_DELETED", async () => {
    const user = userEvent.setup();
    reset_articles([article({ id: 6, title: "Doomed article" })]);
    set_token(user_token());
    const confirm_spy = vi.spyOn(window, "confirm");

    render_app("/");

    expect(await screen.findByText("Doomed article")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByText(ARTICLE_DELETED)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText("Doomed article")).not.toBeInTheDocument());
    expect(await screen.findByText("No articles yet")).toBeInTheDocument();
    expect(confirm_spy).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    confirm_spy.mockRestore();
  });

  it("oculta controles al USER no dueño y la edición directa da permiso denegado", async () => {
    reset_articles([article({ id: 7, user_id: 2 })]);
    set_token(user_token({ sub: "1" }));

    const { unmount } = render_app("/");

    expect(await screen.findByText("A stable title")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();

    unmount();
    render_app("/articles/7/edit");

    expect(await screen.findByText("Not allowed")).toBeInTheDocument();
    expect(screen.getByText(FORBIDDEN)).toBeInTheDocument();
    expect(screen.queryByLabelText("Title")).not.toBeInTheDocument();

    // El backend sigue siendo la autoridad ante una llamada directa.
    await act(async () => {
      await expect(
        client.put("/articles/7", {
          title: "Hijacked title",
          text: "Hijacked body text.",
        }),
      ).rejects.toMatchObject({ status: 403, code: "forbidden" });
    });

    const stored = await client.get("/articles/7");
    expect(stored.data.title).toBe("A stable title");
  });

  it("un ADMIN gestiona y edita el artículo de otro autor", async () => {
    const user = userEvent.setup();
    reset_articles([article({ id: 8, user_id: 2 })]);
    set_token(user_token({ sub: "9", username: "root01AB", role: "ADMIN" }));

    render_app("/");

    expect(await screen.findByText("A stable title")).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Edit" }));

    const title_input = await screen.findByLabelText("Title");
    await user.clear(title_input);
    await user.type(title_input, "Admin edit title");
    await user.click(screen.getByRole("button", { name: "Save article" }));

    expect(await screen.findByText(ARTICLE_UPDATED)).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Admin edit title" })).toBeInTheDocument();
    expect(screen.getByText("Author #2")).toBeInTheDocument();
  });
});
