import { Navigate } from 'react-router';
import { useEffect } from 'react';
import { isTokenExpired, clearAuth } from '../utils/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  useEffect(() => {
    const interval = setInterval(() => {
      if (isTokenExpired()) {
        clearAuth();
        window.location.href = '/login';
      }
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const role = localStorage.getItem('role');
  if (role !== 'admin') {
    return <Navigate to="/login" replace />;
  }
  
  if (isTokenExpired()) {
    clearAuth();
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
