import { Link, NavLink } from "react-router-dom";

import { useAuthContext } from "../../context/AuthContext.jsx";

const LINK_CLASSES =
  "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

// Resalta el enlace de la ruta activa.
function nav_link_classes({ isActive }) {
  return `${LINK_CLASSES} ${isActive ? "bg-accent text-accent-foreground" : ""}`.trim();
}

/**
 * Barra de navegación: enlaces públicos y acciones según el rol (BR-14).
 * No ofrece ningún control para cerrar sesión (BR-8).
 */
export default function Navbar() {
  const { isAuthenticated, isAdmin, user } = useAuthContext();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          className="mr-auto rounded-md px-1 text-base font-semibold text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Personal Blog
        </Link>

        <NavLink to="/" end className={nav_link_classes}>
          Home
        </NavLink>

        {isAuthenticated ? (
          <>
            <NavLink to="/articles/new" className={nav_link_classes}>
              New article
            </NavLink>
            {isAdmin ? (
              <NavLink to="/admin" className={nav_link_classes}>
                Admin
              </NavLink>
            ) : null}
            {user?.username ? (
              <span className="hidden px-2 text-sm text-muted-foreground sm:inline">
                @{user.username}
              </span>
            ) : null}
          </>
        ) : (
          <>
            <NavLink to="/login" className={nav_link_classes}>
              Login
            </NavLink>
            <NavLink to="/register" className={nav_link_classes}>
              Register
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
