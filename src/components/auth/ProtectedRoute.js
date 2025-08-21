import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { checkAuth } from '../../store/slices/authSlice';

const ProtectedRoute = ({ children }) => {
  const dispatch = useDispatch();
  const { isAuthenticated, loading, user } = useSelector((state) => state.auth);

  useEffect(() => {
    // Check authentication status when component mounts
    // Only dispatch if we're in loading state and have no user
    console.log('ProtectedRoute useEffect:', { loading, isAuthenticated, user: !!user });
    if (loading && !user) {
      console.log('Dispatching checkAuth action');
      dispatch(checkAuth());
    }
  }, [dispatch, loading, user, isAuthenticated]);

  if (loading) {
    console.log('ProtectedRoute: Showing loading spinner');
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    console.log('ProtectedRoute: Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  // Render children if authenticated
  console.log('ProtectedRoute: Authenticated, rendering children');
  return children;
};

export default ProtectedRoute;
