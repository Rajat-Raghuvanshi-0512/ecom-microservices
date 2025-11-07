import type {
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
} from '../types.js';
import { tokenStorage } from './storage';

const AUTH_SERVICE_URL =
  process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || 'http://localhost:4000';

async function fetchWithAuth<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = tokenStorage.getAccessToken();

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      error: { message: 'An error occurred' },
    }));
    throw new Error(error.error?.message || 'Request failed');
  }

  return response.json();
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await fetch(`${AUTH_SERVICE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: { message: 'Login failed' },
      }));
      throw new Error(error.error?.message || 'Login failed');
    }

    return response.json();
  },

  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    const response = await fetch(`${AUTH_SERVICE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: { message: 'Registration failed' },
      }));
      throw new Error(error.error?.message || 'Registration failed');
    }

    return response.json();
  },

  refreshToken: async (): Promise<{
    accessToken: string;
    refreshToken: string;
  }> => {
    const refreshToken = tokenStorage.getRefreshToken();

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch(`${AUTH_SERVICE_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: { message: 'Token refresh failed' },
      }));
      throw new Error(error.error?.message || 'Token refresh failed');
    }

    return response.json();
  },

  logout: async (): Promise<void> => {
    const refreshToken = tokenStorage.getRefreshToken();

    if (refreshToken) {
      try {
        await fetch(`${AUTH_SERVICE_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken }),
        });
      } catch {
        // Ignore logout errors
      }
    }
  },

  getCurrentUser: async (): Promise<unknown> => {
    return fetchWithAuth<{ user: unknown }>(`${AUTH_SERVICE_URL}/api/users/me`);
  },
};
