import { Link } from "react-router-dom";

import Button from "../../ui/Button.jsx";
import { useAuthContext } from "../../../context/AuthContext.jsx";
import { author_label } from "../../../utils/author.js";
import { format_created_at } from "../../../utils/date.js";

const EDIT_CLASSES =
  "inline-flex h-10 items-center justify-center rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none";

/**
 * Vista de un artículo con controles de gestión para dueño/ADMIN (BR-10).
 * El borrado es inmediato, sin diálogo de confirmación (BR-11).
 * @param {{
 *   article: import("../../../types/models.js").Article,
 *   canManage?: boolean,
 *   onDelete?: (article: import("../../../types/models.js").Article) => void,
 *   deleting?: boolean,
 * }} props
 */
export default function ArticleDetail({ article, canManage = false, onDelete, deleting = false }) {
  const { session } = useAuthContext();

  return (
    <article className="mx-auto w-full max-w-2xl">
      <Link
        to="/"
        className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        ← Back to articles
      </Link>

      <h1 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl">{article.title}</h1>

      <p className="mt-2 text-sm text-muted-foreground">
        <span>{author_label(article, session)}</span>
        <span aria-hidden="true"> · </span>
        <time dateTime={article.created_at}>{format_created_at(article.created_at)}</time>
      </p>

      <p className="mt-6 leading-relaxed whitespace-pre-line text-foreground">{article.text}</p>

      {canManage ? (
        <div className="mt-8 flex items-center gap-2">
          <Link to={`/articles/${article.id}/edit`} className={EDIT_CLASSES}>
            Edit
          </Link>
          <Button variant="danger" loading={deleting} onClick={() => onDelete?.(article)}>
            Delete
          </Button>
        </div>
      ) : null}
    </article>
  );
}
