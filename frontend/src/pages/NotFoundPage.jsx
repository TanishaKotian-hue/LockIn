import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowLeft, Home } from 'lucide-react';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-bg text-text">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center h-20 w-20 rounded-3xl bg-primary-soft text-primary border border-primary/30 mb-6 shadow-lg">
          <Lock className="h-10 w-10" />
        </div>
        <h1 className="text-7xl font-bold font-display text-primary tracking-tight">404</h1>
        <h2 className="text-2xl font-bold font-display text-text mt-3">Page Not Found</h2>
        <p className="text-sm text-text-muted mt-2">
          The page or collaboration room you are looking for has been locked or does not exist.
        </p>

        <div className="mt-8 flex justify-center gap-3">
          <Link to="/dashboard">
            <Button variant="primary">
              <Home className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
