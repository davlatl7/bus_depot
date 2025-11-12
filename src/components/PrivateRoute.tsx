import React, { useEffect, useState, useRef } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { CircularProgress, Box } from '@mui/material';

const PrivateRoute: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const redirectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    console.log('PrivateRoute - Auth state:', { isAuthenticated, loading });
    
    // Clear any existing timeout to prevent race conditions
    if (redirectTimeoutRef.current) {
      clearTimeout(redirectTimeoutRef.current);
    }
    
    // Only set redirect state after loading is complete and user is not authenticated
    if (!loading && !isAuthenticated) {
      // Add a small delay to prevent rapid redirects during authentication state changes
      redirectTimeoutRef.current = setTimeout(() => {
        console.log('User not authenticated, preparing to redirect to login');
        setShouldRedirect(true);
      }, 300);
    } else if (isAuthenticated) {
      setShouldRedirect(false);
    }
    
    return () => {
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, [isAuthenticated, loading]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Only redirect after the debounce timeout has completed
  if (shouldRedirect) {
    console.log('Redirecting to login page');
    return <Navigate to="/login" replace />;
  }

  console.log('User authenticated, rendering outlet');
  return <Outlet />;
};

export default PrivateRoute; 