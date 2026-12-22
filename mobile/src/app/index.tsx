import { Redirect } from 'expo-router';

import { LoginScreen } from '../features/auth/LoginScreen';
import { useSession } from '../features/auth/session';

export default function LoginRoute() {
  const { session, restoring } = useSession();
  if (restoring) {
    return null;
  }
  return session ? <Redirect href="/shipments" /> : <LoginScreen />;
}
