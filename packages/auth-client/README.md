# Auth Client Package

Shared authentication client package for React applications in the monorepo.

## Features

- **Auth Context**: React context for managing authentication state
- **Protected Routes**: Component wrapper for route protection
- **Token Management**: Secure token storage and refresh handling
- **API Integration**: Pre-configured API client for auth service

## Usage

### Setup

1. Wrap your app with `AuthProvider`:

```tsx
import { AuthProvider } from '@repo/auth-client';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
```

2. Use the `useAuth` hook:

```tsx
'use client';

import { useAuth } from '@repo/auth-client';

export function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();
  
  // ... use auth state
}
```

3. Protect routes:

```tsx
import { ProtectedRoute } from '@repo/auth-client';

export default function ProtectedPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <YourContent />
    </ProtectedRoute>
  );
}
```

## API

### `useAuth()`

Returns:
- `user: User | null` - Current user object
- `isLoading: boolean` - Loading state
- `isAuthenticated: boolean` - Whether user is authenticated
- `login(credentials)` - Login function
- `register(credentials)` - Register function
- `logout()` - Logout function
- `refreshToken()` - Refresh access token

### `ProtectedRoute`

Props:
- `children: ReactNode` - Content to protect
- `redirectTo?: string` - Redirect path if not authenticated (default: '/login')
- `requiredRole?: 'USER' | 'ADMIN'` - Required role for access

## Environment Variables

Set `NEXT_PUBLIC_AUTH_SERVICE_URL` in your app's `.env.local`:
```
NEXT_PUBLIC_AUTH_SERVICE_URL=http://localhost:4000
```

