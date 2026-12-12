import { Link, useParams } from "react-router-dom";

import ArticleDetail from "../components/features/article/ArticleDetail.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import { useAuthContext } from "../context/AuthContext.jsx";
import { useArticle } from "../hooks/use_article.js";
import { ARTICLE_NOT_FOUND } from "../utils/messages.js";
import { can_manage_article } from "../utils/permissions.js";

const BACK_LINK_CLASSES =
  "inline-flex h-10 items-center justify-center rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none";

/**
 * Página de detalle público; muestra controles solo si la sesión puede gestionar
 * el artículo y delega el borrado inmediato en `use_article` (BR-10, BR-11).
 */
export default function ArticleDetailPage() {
  const { id } = useParams();
  const { session } = useAuthContext();
  const { article, loading, error, remove, isSubmitting } = useArticle(id);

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
        title={error === ARTICLE_NOT_FOUND ? "Article not found" : "Could not load article"}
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

  return (
    <ArticleDetail
      article={article}
      canManage={can_manage_article(article, session)}
      onDelete={() => remove()}
      deleting={isSubmitting}
    />
  );
}
