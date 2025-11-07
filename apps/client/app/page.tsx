'use client';

import { ProtectedRoute } from '@repo/auth-client';
import { useAuth } from '@repo/auth-client';
import { Button } from '@repo/ui/button';
import { Card, CardHeader, CardContent } from '@repo/ui/card';

export default function Home() {
  return (
    <ProtectedRoute>
      <HomeContent />
    </ProtectedRoute>
  );
}

function HomeContent() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-2xl">
        <CardHeader
          title="Welcome to Ecommerce Client"
          description="You are successfully authenticated!"
        />
        <CardContent>
          <div className="space-y-4">
            <div className="rounded-lg bg-blue-50 p-4">
              <h3 className="font-semibold text-blue-900 mb-2">
                User Information
              </h3>
              <div className="space-y-1 text-sm text-blue-800">
                <p>
                  <span className="font-medium">Email:</span> {user?.email}
                </p>
                <p>
                  <span className="font-medium">Name:</span>{' '}
                  {user?.name || 'N/A'}
                </p>
                <p>
                  <span className="font-medium">Role:</span> {user?.role}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <Button variant="outline" onClick={() => logout()}>
                Logout
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
