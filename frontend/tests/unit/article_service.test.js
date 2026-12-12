import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { create, getAll, getById, remove, update } from "../../src/services/article_service.js";
import { server } from "../msw/server.js";

const article = {
  id: 1,
  title: "My first post",
  text: "This is a valid article text.",
  user_id: 7,
  created_at: "2026-06-15T12:30:00Z",
};

describe("services/article_service", () => {
  it("getAll devuelve el arreglo de artículos", async () => {
    server.use(http.get(/\/articles$/, () => HttpResponse.json([article])));

    await expect(getAll()).resolves.toEqual([article]);
  });

  it("getById devuelve un artículo", async () => {
    server.use(http.get(/\/articles\/1$/, () => HttpResponse.json(article)));

    await expect(getById(1)).resolves.toEqual(article);
  });

  it("getById con 404 lanza article_not_found", async () => {
    server.use(
      http.get(/\/articles\/99$/, () =>
        HttpResponse.json(
          { detail: "Article not found.", code: "article_not_found" },
          { status: 404 },
        ),
      ),
    );

    await expect(getById(99)).rejects.toMatchObject({
      status: 404,
      code: "article_not_found",
    });
  });

  it("create envía solo title y text y devuelve el artículo", async () => {
    let received;
    server.use(
      http.post(/\/articles$/, async ({ request }) => {
        received = await request.json();
        return HttpResponse.json(article, { status: 201 });
      }),
    );

    const result = await create({
      title: "My first post",
      text: "This is a valid article text.",
      user_id: 999,
      created_at: "1999-01-01T00:00:00Z",
    });

    // BR-12: autor y fecha nunca viajan en el payload.
    expect(received).toEqual({
      title: "My first post",
      text: "This is a valid article text.",
    });
    expect(result).toEqual(article);
  });

  it("update envía solo title y text y devuelve el artículo", async () => {
    let received;
    server.use(
      http.put(/\/articles\/1$/, async ({ request }) => {
        received = await request.json();
        return HttpResponse.json({
          ...article,
          title: received.title,
          text: received.text,
        });
      }),
    );

    const result = await update(1, {
      title: "Edited title",
      text: "Edited article text that is long enough.",
      user_id: 999,
    });

    expect(received).toEqual({
      title: "Edited title",
      text: "Edited article text that is long enough.",
    });
    expect(result.title).toBe("Edited title");
  });

  it("remove resuelve en 204", async () => {
    server.use(http.delete(/\/articles\/1$/, () => new HttpResponse(null, { status: 204 })));

    await expect(remove(1)).resolves.toBeUndefined();
  });
});
