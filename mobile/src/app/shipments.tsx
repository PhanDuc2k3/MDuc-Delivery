import { Redirect } from 'expo-router';

import { useSession } from '../features/auth/session';
import { ShipmentsScreen } from '../features/shipments/ShipmentsScreen';

export default function ShipmentsRoute() {
  const { session, restoring } = useSession();
  if (restoring) {
    return null;
  }
  return session ? <ShipmentsScreen session={session} /> : <Redirect href="/" />;
}
