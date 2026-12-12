import Button from "../../ui/Button.jsx";
import EmptyState from "../../ui/EmptyState.jsx";
import ErrorState from "../../ui/ErrorState.jsx";
import Spinner from "../../ui/Spinner.jsx";

const TH_CLASSES = "px-4 py-3 text-xs font-medium tracking-wide text-muted-foreground uppercase";
const TD_CLASSES = "px-4 py-3 text-sm text-foreground";

function RoleBadge({ role }) {
  const classes =
    role === "ADMIN"
      ? "border-primary/40 bg-primary/10 text-primary"
      : "border-border bg-muted text-muted-foreground";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${classes}`}
    >
      {role}
    </span>
  );
}

/**
 * Tabla de usuarios del panel ADMIN (BR-14). Solo ofrece promover a ADMIN
 * en las filas con rol USER; el backend sigue siendo la autoridad.
 * @param {{
 *   users?: import("../../../types/models.js").User[],
 *   onPromote?: (id: number | string) => void,
 *   promotingId?: number | string | null,
 *   loading?: boolean,
 *   error?: string | null,
 *   onRetry?: () => void,
 * }} props
 */
export default function UserTable({
  users = [],
  onPromote,
  promotingId = null,
  loading = false,
  error = null,
  onRetry,
}) {
  if (loading) {
    return (
      <div className="py-12">
        <Spinner label="Loading users..." />
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Could not load users" message={error} onRetry={onRetry} />;
  }

  if (users.length === 0) {
    return <EmptyState title="No users yet" message="Users will appear here once they register." />;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[36rem] border-collapse text-left">
        <thead className="border-b border-border bg-muted/50">
          <tr>
            <th scope="col" className={TH_CLASSES}>
              Username
            </th>
            <th scope="col" className={TH_CLASSES}>
              Email
            </th>
            <th scope="col" className={TH_CLASSES}>
              Role
            </th>
            <th scope="col" className={`${TH_CLASSES} text-right`}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const is_promoting = String(promotingId) === String(user.id);

            return (
              <tr key={user.id} className="border-b border-border/60 last:border-0">
                <td className={TD_CLASSES}>{user.username}</td>
                <td className={TD_CLASSES}>{user.email}</td>
                <td className={TD_CLASSES}>
                  <RoleBadge role={user.role} />
                </td>
                <td className={`${TD_CLASSES} text-right`}>
                  {user.role === "USER" ? (
                    <Button
                      variant="secondary"
                      loading={is_promoting}
                      disabled={promotingId != null && !is_promoting}
                      aria-label={`Promote ${user.username}`}
                      onClick={() => onPromote?.(user.id)}
                    >
                      Promote
                    </Button>
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
