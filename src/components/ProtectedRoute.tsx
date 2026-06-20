import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

interface ProtectedRouteProps {
  allowedRoles: string[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, token } = useSelector((state: RootState) => state.auth);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (user && !allowedRoles.includes(user.role)) {
    // Redirect based on role if they try to access something forbidden
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'PETUGAS') return <Navigate to="/petugas" replace />;
    return <Navigate to="/peserta" replace />;
  }

  return <Outlet />;
}
