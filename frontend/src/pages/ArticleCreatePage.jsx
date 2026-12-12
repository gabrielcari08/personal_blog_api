import { useState } from "react";
import { Link } from "react-router-dom";

import ArticleForm from "../components/features/article/ArticleForm.jsx";
import { useArticle } from "../hooks/use_article.js";

/**
 * Página de creación de artículos (protegida por la ruta). El hook valida,
 * muestra el toast de éxito y navega a la lista (BR-5, BR-13).
 */
export default function ArticleCreatePage() {
  const { create, isSubmitting } = useArticle();
  const [field_errors, set_field_errors] = useState({});
  const [global_error, set_global_error] = useState(null);

  async function handle_submit(values) {
    set_global_error(null);
    const result = await create(values);

    if (result?.ok) {
      return;
    }

    set_field_errors(result?.fieldErrors ?? {});
    set_global_error(result?.global ?? null);
  }

  return (
    <section className="mx-auto w-full max-w-2xl">
      <Link
        to="/"
        className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        ← Back to articles
      </Link>

      <h1 className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl">New article</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Write a title and the body of your article.
      </p>

      {global_error ? (
        <p
          role="alert"
          className="mt-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {global_error}
        </p>
      ) : null}

      <div className="mt-6">
        <ArticleForm
          initialValues={{ title: "", text: "" }}
          onSubmit={handle_submit}
          submitting={isSubmitting}
          fieldErrors={field_errors}
        />
      </div>
    </section>
  );
}
