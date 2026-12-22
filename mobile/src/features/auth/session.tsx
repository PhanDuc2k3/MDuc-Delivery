import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Alert, Platform } from 'react-native';

import { apiRequest } from '../../api/client';

type Session = {
  accessToken: string;
  staff: {
    displayName: string;
  };
};

type SessionContextValue = {
  session: Session | null;
  restoring: boolean;
  signIn(username: string, password: string, remember: boolean): Promise<void>;
  signOut(): void;
};

const SessionContext = createContext<SessionContextValue | null>(null);
const sessionKey = 'mducdelivery.session';
const canStoreSession = Platform.OS === 'android' || Platform.OS === 'ios';

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [restoring, setRestoring] = useState(canStoreSession);

  useEffect(() => {
    if (!canStoreSession) {
      return;
    }

    let active = true;
    async function restoreSession() {
      try {
        const saved = await SecureStore.getItemAsync(sessionKey);
        const previous = saved ? JSON.parse(saved) as Session | null : null;
        if (active && typeof previous?.accessToken === 'string' && typeof previous.staff?.displayName === 'string') {
          setSession(previous);
        }
      } catch {
        // A missing or unreadable saved session is handled through sign-in.
      } finally {
        if (active) {
          setRestoring(false);
        }
      }
    }

    void restoreSession();
    return () => { active = false; };
  }, []);

  async function signIn(username: string, password: string, remember: boolean) {
    const nextSession = await apiRequest<Session>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (canStoreSession && remember) {
      try {
        await SecureStore.setItemAsync(sessionKey, JSON.stringify(nextSession));
      } catch {
        Alert.alert('Ghi nhớ đăng nhập', 'Thiết bị chưa lưu được phiên đăng nhập. Bạn vẫn có thể tiếp tục sử dụng app.');
      }
    }
    setSession(nextSession);
  }

  const signOut = useCallback(() => {
    setSession(null);
    if (canStoreSession) {
      void SecureStore.deleteItemAsync(sessionKey).catch(() => {
        Alert.alert('Đăng xuất', 'Thiết bị chưa xóa được phiên đã lưu.');
      });
    }
  }, []);

  return <SessionContext.Provider value={{ session, restoring, signIn, signOut }}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('SessionProvider is missing.');
  }
  return context;
}
