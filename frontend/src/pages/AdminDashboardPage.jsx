import UserTable from "../components/features/admin/UserTable.jsx";
import { useAdminUsers } from "../hooks/use_admin_users.js";

/**
 * Panel ADMIN: lista usuarios y permite promover USER → ADMIN (BR-14).
 * La ruta queda protegida por `RequireAdmin` (wired in T31); los toasts de
 * éxito y de 403 los emite `use_admin_users` (BR-5, BR-18).
 */
export default function AdminDashboardPage() {
  const { users, loading, error, refetch, promote, promotingId } = useAdminUsers();

  return (
    <section>
      <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">Admin dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Promote registered users to administrators.
      </p>

      <div className="mt-6">
        <UserTable
          users={users}
          loading={loading}
          error={error}
          onRetry={refetch}
          onPromote={promote}
          promotingId={promotingId}
        />
      </div>
    </section>
  );
}
