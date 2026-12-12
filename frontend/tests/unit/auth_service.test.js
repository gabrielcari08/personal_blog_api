import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { login, register } from "../../src/services/auth_service.js";
import { server } from "../msw/server.js";

describe("services/auth_service", () => {
  it("register llama a POST /users/register y devuelve el usuario USER", async () => {
    server.use(
      http.post(/\/users\/register$/, async ({ request }) => {
        const body = await request.json();
        return HttpResponse.json(
          {
            id: 1,
            username: body.username,
            email: body.email,
            role: "USER",
          },
          { status: 201 },
        );
      }),
    );

    const user = await register({
      username: "user01AB",
      email: "user@mail.com",
      password: "password1",
    });

    expect(user).toEqual({
      id: 1,
      username: "user01AB",
      email: "user@mail.com",
      role: "USER",
    });
    // BR-7: el registro no devuelve token.
    expect(user.access_token).toBeUndefined();
  });

  it("login llama a POST /users/login y devuelve el token", async () => {
    server.use(
      http.post(/\/users\/login$/, () =>
        HttpResponse.json({ access_token: "jwt-token", token_type: "bearer" }),
      ),
    );

    const result = await login({ identifier: "user01AB", password: "password1" });

    expect(result.access_token).toBe("jwt-token");
  });

  it("login con 401 lanza un ApiError invalid_credentials", async () => {
    server.use(
      http.post(/\/users\/login$/, () =>
        HttpResponse.json(
          { detail: "Invalid credentials.", code: "invalid_credentials" },
          { status: 401 },
        ),
      ),
    );

    await expect(login({ identifier: "user01AB", password: "wrong-pass" })).rejects.toMatchObject({
      status: 401,
      code: "invalid_credentials",
      fieldErrors: {},
    });
  });

  it("register con 409 mapea el duplicado al campo username", async () => {
    server.use(
      http.post(/\/users\/register$/, () =>
        HttpResponse.json(
          { detail: "Username already registered.", code: "duplicate_username" },
          { status: 409 },
        ),
      ),
    );

    await expect(
      register({
        username: "user01AB",
        email: "user@mail.com",
        password: "password1",
      }),
    ).rejects.toMatchObject({
      status: 409,
      code: "duplicate_username",
      fieldErrors: { username: "Username already registered." },
    });
  });
});
