'use client';

import { AuthProvider } from '@repo/auth-client';

export function Providers({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
