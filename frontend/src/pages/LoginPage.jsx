import LoginForm from "../components/features/auth/LoginForm.jsx";
import GuestRoute from "../routes/GuestRoute.jsx";

/**
 * Página de login para invitados; delega la lógica en LoginForm (BR-7, BR-9).
 */
export default function LoginPage() {
  return (
    <GuestRoute>
      <LoginForm />
    </GuestRoute>
  );
}
