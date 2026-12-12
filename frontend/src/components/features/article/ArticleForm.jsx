import { useState } from "react";

import Button from "../../ui/Button.jsx";
import Input from "../../ui/Input.jsx";
import Textarea from "../../ui/Textarea.jsx";

const EMPTY_VALUES = { title: "", text: "" };

/**
 * Formulario de creación/edición con solo título y texto (BR-12).
 * Los errores llegan ya normalizados y se muestran inline (BR-3, BR-4).
 * @param {{
 *   initialValues?: import("../../../types/models.js").ArticleFormState,
 *   onSubmit?: (values: import("../../../types/models.js").ArticleFormState) => void,
 *   submitting?: boolean,
 *   fieldErrors?: import("../../../types/models.js").FieldErrors,
 * }} props
 */
export default function ArticleForm({
  initialValues,
  onSubmit,
  submitting = false,
  fieldErrors = {},
}) {
  const [values, set_values] = useState({ ...EMPTY_VALUES, ...initialValues });

  function handle_change(event) {
    const { name, value } = event.target;
    set_values((current) => ({ ...current, [name]: value }));
  }

  function handle_submit(event) {
    event.preventDefault();
    onSubmit?.(values);
  }

  return (
    <form onSubmit={handle_submit} noValidate className="space-y-4">
      <Input
        label="Title"
        name="title"
        value={values.title}
        onChange={handle_change}
        error={fieldErrors.title}
      />

      <Textarea
        label="Text"
        name="text"
        value={values.text}
        onChange={handle_change}
        error={fieldErrors.text}
      />

      <Button type="submit" loading={submitting}>
        Save article
      </Button>
    </form>
  );
}
