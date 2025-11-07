import { Button } from '@repo/ui/button';
import { Card, CardHeader, CardContent } from '@repo/ui/card';
import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-md text-center">
        <CardHeader
          title="Access Denied"
          description="You don't have permission to access this page"
        />
        <CardContent>
          <div className="space-y-4">
            <p className="text-gray-600">
              You need the appropriate role to view this content.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/">
                <Button variant="outline">Go Home</Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

