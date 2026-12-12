import ArticleCard from "./ArticleCard.jsx";
import EmptyState from "../../ui/EmptyState.jsx";
import ErrorState from "../../ui/ErrorState.jsx";
import Spinner from "../../ui/Spinner.jsx";

/**
 * Lista de artículos con estados de carga, error y vacío (BR-17).
 * `canManage` decide por tarjeta si se muestran los controles (BR-10).
 * @param {{
 *   articles?: import("../../../types/models.js").Article[],
 *   loading?: boolean,
 *   error?: string | null,
 *   canManage?: (article: import("../../../types/models.js").Article) => boolean,
 *   onDelete?: (article: import("../../../types/models.js").Article) => void,
 *   onRetry?: () => void,
 * }} props
 */
export default function ArticleList({
  articles = [],
  loading = false,
  error = null,
  canManage = () => false,
  onDelete,
  onRetry,
}) {
  if (loading) {
    return (
      <div className="py-12">
        <Spinner label="Loading articles..." />
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Could not load articles" message={error} onRetry={onRetry} />;
  }

  if (articles.length === 0) {
    return (
      <EmptyState title="No articles yet" message="Publish the first article to see it here." />
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {articles.map((article) => (
        <li key={article.id} className="h-full">
          <ArticleCard article={article} canManage={canManage(article)} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  );
}
