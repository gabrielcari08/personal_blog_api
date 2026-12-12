import { Link } from "react-router-dom";

import Button from "../../ui/Button.jsx";
import { useAuthContext } from "../../../context/AuthContext.jsx";
import { author_label } from "../../../utils/author.js";
import { format_created_at } from "../../../utils/date.js";

/**
 * Tarjeta de artículo con título, autor, fecha y controles de gestión (BR-1, BR-10).
 * Los controles solo se muestran cuando `canManage` es verdadero.
 * @param {{
 *   article: import("../../../types/models.js").Article,
 *   canManage?: boolean,
 *   onDelete?: (article: import("../../../types/models.js").Article) => void,
 * }} props
 */
export default function ArticleCard({ article, canManage = false, onDelete }) {
  const { session } = useAuthContext();

  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm transition-colors hover:border-ring/40">
      <h3 className="text-lg font-semibold">
        <Link
          to={`/articles/${article.id}`}
          className="rounded-sm hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {article.title}
        </Link>
      </h3>

      <p className="mt-1 text-sm text-muted-foreground">
        <span>{author_label(article, session)}</span>
        <span aria-hidden="true"> · </span>
        <time dateTime={article.created_at}>{format_created_at(article.created_at)}</time>
      </p>

      <p className="mt-3 line-clamp-3 flex-1 text-sm text-muted-foreground">{article.text}</p>

      {canManage ? (
        <div className="mt-4 flex items-center gap-2">
          <Link
            to={`/articles/${article.id}/edit`}
            className="inline-flex h-10 items-center justify-center rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            Edit
          </Link>
          <Button variant="danger" onClick={() => onDelete?.(article)}>
            Delete
          </Button>
        </div>
      ) : null}
    </article>
  );
}
