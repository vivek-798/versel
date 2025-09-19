import { redirect } from 'next/navigation';

export default function LoginPage() {
  // Redirect to user login by default
  redirect('/login/user');
}
