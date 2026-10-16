import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, UserRole } from './AuthContext';
import { useTranslation } from 'react-i18next';
import { ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, profile, loading } = useAuth();
  const location = useLocation();
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-primary">Loading VATSALYA...</span>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Pending activation status check
  if (profile?.status === 'pending' && location.pathname !== '/pending') {
    return <Navigate to="/pending" replace />;
  }

  // Role permissions check
  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 bg-surface rounded-card border border-line m-6">
        <div className="w-12 h-12 rounded-full bg-danger/10 text-danger flex items-center justify-center mb-3">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="font-display font-bold text-xl text-primary-deep mb-1">Access Restricted</h2>
        <p className="text-xs text-ink-muted mb-4">{t('error.accessDenied')}</p>
        <button
          onClick={() => window.history.back()}
          className="px-5 py-2 rounded-full bg-cream border border-line text-xs font-semibold hover:bg-surface"
        >
          Go Back
        </button>
      </div>
    );
  }

  return <>{children}</>;
};
