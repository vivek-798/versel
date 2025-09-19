import { redirect } from 'next/navigation';

export default function RegisterPage() {
  // Redirect to user register by default
  redirect('/register/user');
}
