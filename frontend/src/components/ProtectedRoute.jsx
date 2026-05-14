import React from 'react';
import { Navigate } from 'react-router-dom';
import { obtenirToken } from '../services/storage';

export default function ProtectedRoute({ children }) {
  const token = obtenirToken();

  if (!token) {
    return <Navigate to="/connexion" replace />;
  }

  return children;
}