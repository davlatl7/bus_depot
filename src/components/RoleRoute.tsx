// Этот компонент больше не используется и был заменен на AuthRoute в App.tsx
// Файл сохранен для совместимости
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface RoleRouteProps {
  allowedRoles: string[];
  children: React.ReactNode;
}

/**
 * @deprecated Используйте AuthRoute из App.tsx
 */
const RoleRoute: React.FC<RoleRouteProps> = ({ allowedRoles, children }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" />;
  }

  return <>{children}</>;
};

export default RoleRoute; 