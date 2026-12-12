import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import ArticleForm from "../components/features/article/ArticleForm.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import { useAuthContext } from "../context/AuthContext.jsx";
import { useArticle } from "../hooks/use_article.js";
import { FORBIDDEN } from "../utils/messages.js";
import { can_manage_article } from "../utils/permissions.js";

const BACK_LINK_CLASSES =
  "inline-flex h-10 items-center justify-center rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none";

/**
 * Página de edición (protegida por la ruta). El formulario solo envía título
 * y texto; autor y fecha permanecen intactos (BR-12). El backend es la
 * autoridad final ante un 403 (BR-10).
 */
export default function ArticleEditPage() {
  const { id } = useParams();
  const { session } = useAuthContext();
  const { article, loading, error, update, isSubmitting } = useArticle(id);
  const [field_errors, set_field_errors] = useState({});
  const [global_error, set_global_error] = useState(null);

  async function handle_submit(values) {
    set_global_error(null);
    const result = await update(values);

    if (result?.ok) {
      return;
    }

    set_field_errors(result?.fieldErrors ?? {});
    set_global_error(result?.global ?? null);
  }

  if (loading) {
    return (
      <div className="py-12">
        <Spinner label="Loading article..." />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load article"
        message={error}
        action={
          <Link to="/" className={BACK_LINK_CLASSES}>
            Back to articles
          </Link>
        }
      />
    );
  }

  if (!article) {
    return null;
  }

  // Ocultar el formulario a quien no puede gestionar; el backend también lo impide.
  if (!can_manage_article(article, session)) {
    return (
      <ErrorState
        title="Not allowed"
        message={FORBIDDEN}
        action={
          <Link to={`/articles/${article.id}`} className={BACK_LINK_CLASSES}>
            Back to article
          </Link>
        }
      />
    );
  }

  return (
    <section className="mx-auto w-full max-w-2xl">
      <Link
        to={`/articles/${article.id}`}
        className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        ← Back to article
      </Link>

      <h1 className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl">Edit article</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Update the title or the body. Author and creation time are kept.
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
          initialValues={{ title: article.title, text: article.text }}
          onSubmit={handle_submit}
          submitting={isSubmitting}
          fieldErrors={field_errors}
        />
      </div>
    </section>
  );
}
