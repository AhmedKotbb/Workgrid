import { createContext, useContext, type ReactNode } from 'react';
import { trpc } from '../../lib/trpc';

type AuthUser = {
  id: string;
  name: string;
  email: string;
  emailVerifiedAt: string | Date | null;
  isSuperAdmin: boolean;
};

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  refetch: () => Promise<unknown>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const meQuery = trpc.auth.me.useQuery(undefined, {
    retry: false,
  });

  return (
    <AuthContext.Provider
      value={{
        user: meQuery.isError ? null : (meQuery.data ?? null),
        isLoading: meQuery.isLoading,
        refetch: meQuery.refetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return value;
}
