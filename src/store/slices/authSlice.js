import { createSlice } from '@reduxjs/toolkit';
import { setAuthData, clearAuthData } from '../../utils/authUtils';

// Get initial state from localStorage if available
const getInitialState = () => {
  try {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    
    console.log('Loading auth state from localStorage:', { savedUser: !!savedUser, savedToken: !!savedToken });
    
    if (savedUser && savedToken) {
      const user = JSON.parse(savedUser);
      console.log('User authenticated from localStorage:', user);
      return {
        user: user,
        isAuthenticated: true,
        loading: false,
        error: null,
      };
    }
  } catch (error) {
    console.error('Error loading auth state from localStorage:', error);
  }
  
  console.log('No saved auth state, starting as unauthenticated');
  return {
    user: null,
    isAuthenticated: false,
    loading: true, // Start with loading true to check localStorage
    error: null,
  };
};

const initialState = getInitialState();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload;
      state.error = null;
      
      // Save to localStorage
      const token = 'demo-token-' + Date.now(); // Mock token for demo
      setAuthData(action.payload, token);
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      
      // Clear localStorage
      clearAuthData();
    },
    registerStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    registerSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload;
      state.error = null;
      
      // Save to localStorage
      const token = 'demo-token-' + Date.now(); // Mock token for demo
      setAuthData(action.payload, token);
    },
    registerFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    checkAuth: (state) => {
      // This action will be used to check authentication status
      // The actual logic is handled in the initial state
      console.log('checkAuth action dispatched, setting loading to false');
      state.loading = false; // Set loading to false after checking
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  registerStart,
  registerSuccess,
  registerFailure,
  checkAuth,
} = authSlice.actions;

export default authSlice.reducer;
