import LoginForm from '../components/LoginForm';
import SignupForm from '../components/SignupForm';

export function LoginPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-14">
      <LoginForm />
    </div>
  );
}

export function SignupPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-14">
      <SignupForm />
    </div>
  );
}
