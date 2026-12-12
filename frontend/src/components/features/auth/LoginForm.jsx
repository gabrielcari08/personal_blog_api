import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import Button from "../../ui/Button.jsx";
import Input from "../../ui/Input.jsx";
import { useAuth } from "../../../hooks/use_auth.js";
import { SESSION_EXPIRED } from "../../../utils/messages.js";
import { validate_login } from "../../../utils/validators.js";

const INITIAL_VALUES = { identifier: "", password: "" };

/**
 * Formulario de login con validación cliente, error genérico (BR-6) y
 * aviso de sesión caducada (BR-9).
 */
export default function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isSubmitting } = useAuth();

  const [values, set_values] = useState(INITIAL_VALUES);
  const [field_errors, set_field_errors] = useState({});
  const [global_error, set_global_error] = useState(null);

  const search_params = new URLSearchParams(location.search);
  const is_session_expired = search_params.get("reason") === "session_expired";
  const register_notice = location.state?.notice;

  function handle_change(event) {
    const { name, value } = event.target;
    set_values((current) => ({ ...current, [name]: value }));
    set_global_error(null);
    set_field_errors((current) => {
      if (!current[name]) {
        return current;
      }
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  async function handle_submit(event) {
    event.preventDefault();
    set_global_error(null);

    const client_errors = validate_login(values);
    if (Object.keys(client_errors).length > 0) {
      set_field_errors(client_errors);
      return;
    }

    set_field_errors({});
    const result = await login(values);

    if (result?.ok) {
      const from = location.state?.from;
      const target = typeof from === "string" && from !== "" ? from : "/";
      navigate(target, { replace: true });
      return;
    }

    set_field_errors(result?.fieldErrors ?? {});
    set_global_error(result?.global ?? null);
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <h1 className="text-2xl font-semibold text-foreground">Log in</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Sign in to publish and manage your articles.
      </p>

      {is_session_expired ? (
        <p
          role="alert"
          className="mt-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {SESSION_EXPIRED}
        </p>
      ) : null}

      {register_notice ? (
        <p
          role="status"
          className="mt-4 rounded-md border border-border bg-secondary px-3 py-2 text-sm text-secondary-foreground"
        >
          {register_notice}
        </p>
      ) : null}

      <form onSubmit={handle_submit} noValidate className="mt-6 space-y-4">
        <Input
          label="Identifier"
          name="identifier"
          autoComplete="username"
          value={values.identifier}
          onChange={handle_change}
          error={field_errors.identifier}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={handle_change}
          error={field_errors.password}
        />

        {global_error ? (
          <p role="alert" className="text-sm text-destructive">
            {global_error}
          </p>
        ) : null}

        <Button type="submit" loading={isSubmitting} className="w-full">
          Log in
        </Button>
      </form>
    </div>
  );
}
