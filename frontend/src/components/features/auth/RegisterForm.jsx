import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Button from "../../ui/Button.jsx";
import Input from "../../ui/Input.jsx";
import { useAuth } from "../../../hooks/use_auth.js";
import { REGISTER_SUCCESS } from "../../../utils/messages.js";
import { validate_register } from "../../../utils/validators.js";

const INITIAL_VALUES = { username: "", email: "", password: "" };

/**
 * Formulario de registro con validación cliente y errores inline (BR-2..BR-4).
 * Al crear la cuenta navega al login sin abrir sesión (BR-7).
 */
export default function RegisterForm() {
  const navigate = useNavigate();
  const { register, isSubmitting } = useAuth();

  const [values, set_values] = useState(INITIAL_VALUES);
  const [field_errors, set_field_errors] = useState({});
  const [global_error, set_global_error] = useState(null);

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

    const client_errors = validate_register(values);
    if (Object.keys(client_errors).length > 0) {
      set_field_errors(client_errors);
      return;
    }

    set_field_errors({});
    const result = await register(values);

    if (result?.ok) {
      // BR-7: se confirma el registro en el login, sin token ni sesión.
      navigate("/login", {
        replace: true,
        state: { notice: REGISTER_SUCCESS },
      });
      return;
    }

    set_field_errors(result?.fieldErrors ?? {});
    set_global_error(result?.global ?? null);
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <h1 className="text-2xl font-semibold text-foreground">Create account</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Register to start publishing your own articles.
      </p>

      <form onSubmit={handle_submit} noValidate className="mt-6 space-y-4">
        <Input
          label="Username"
          name="username"
          autoComplete="username"
          value={values.username}
          onChange={handle_change}
          error={field_errors.username}
        />

        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handle_change}
          error={field_errors.email}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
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
          Create account
        </Button>
      </form>
    </div>
  );
}
