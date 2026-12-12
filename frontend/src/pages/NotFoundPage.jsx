import { Link } from "react-router-dom";

const HOME_LINK_CLASSES =
  "inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none";

/**
 * Pantalla para rutas desconocidas (tema oscuro, sin dependencias de sesión).
 */
export default function NotFoundPage() {
  return (
    <section className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">404</p>
      <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">Page not found</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className={`mt-2 ${HOME_LINK_CLASSES}`}>
        Back to articles
      </Link>
    </section>
  );
}
