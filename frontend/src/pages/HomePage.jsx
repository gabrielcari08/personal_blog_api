import { Link } from "react-router-dom";

import ArticleList from "../components/features/article/ArticleList.jsx";
import { useAuthContext } from "../context/AuthContext.jsx";
import { useArticles } from "../hooks/use_articles.js";
import { can_manage_article } from "../utils/permissions.js";

// Estilo del acceso a creación, alineado con la variante primaria de Button.
const NEW_ARTICLE_CLASSES =
  "inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none";

/**
 * Página principal: lista pública de artículos, más reciente primero (BR-1, BR-17).
 * Calcula por tarjeta si la sesión actual puede gestionarla (BR-10).
 */
export default function HomePage() {
  const { session, isAuthenticated } = useAuthContext();
  const { articles, loading, error, refetch, remove } = useArticles();

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">Latest articles</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Fresh posts from the community, newest first.
          </p>
        </div>

        {isAuthenticated ? (
          <Link to="/articles/new" className={NEW_ARTICLE_CLASSES}>
            New article
          </Link>
        ) : null}
      </header>

      <ArticleList
        articles={articles}
        loading={loading}
        error={error}
        canManage={(article) => can_manage_article(article, session)}
        onDelete={(article) => remove(article.id)}
        onRetry={refetch}
      />
    </section>
  );
}
