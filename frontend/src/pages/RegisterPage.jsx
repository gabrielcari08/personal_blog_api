import RegisterForm from "../components/features/auth/RegisterForm.jsx";
import GuestRoute from "../routes/GuestRoute.jsx";

/**
 * Página de registro para invitados; delega la lógica en RegisterForm (BR-2, BR-7).
 */
export default function RegisterPage() {
  return (
    <GuestRoute>
      <RegisterForm />
    </GuestRoute>
  );
}
