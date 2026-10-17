import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, UserRole } from './AuthContext';
import { useTranslation } from 'react-i18next';
import { ShieldAlert } from 'lucide-react';
import { PageLoader } from '../../components/feedback/LoadingSpinner';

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
    return <PageLoader text="Loading VATSALYA…" />;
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
