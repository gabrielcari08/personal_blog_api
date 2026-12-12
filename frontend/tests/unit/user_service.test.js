import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { list, promote } from "../../src/services/user_service.js";
import { server } from "../msw/server.js";

const users = [
  { id: 1, username: "user01AB", email: "user@mail.com", role: "USER" },
  { id: 2, username: "admin01AB", email: "admin@mail.com", role: "ADMIN" },
];

describe("services/user_service", () => {
  it("list devuelve el arreglo de usuarios", async () => {
    server.use(http.get(/\/users$/, () => HttpResponse.json(users)));

    await expect(list()).resolves.toEqual(users);
  });

  it("promote envía { role: 'ADMIN' } y devuelve el usuario actualizado", async () => {
    let received;
    server.use(
      http.patch(/\/users\/1\/role$/, async ({ request }) => {
        received = await request.json();
        return HttpResponse.json({ ...users[0], role: "ADMIN" });
      }),
    );

    const result = await promote(1);

    expect(received).toEqual({ role: "ADMIN" });
    expect(result).toEqual({ ...users[0], role: "ADMIN" });
  });

  it("promote con 403 lanza forbidden", async () => {
    server.use(
      http.patch(/\/users\/1\/role$/, () =>
        HttpResponse.json({ detail: "Admin role required.", code: "forbidden" }, { status: 403 }),
      ),
    );

    await expect(promote(1)).rejects.toMatchObject({ status: 403, code: "forbidden" });
  });
});
