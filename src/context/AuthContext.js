import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../utils/constants'; // Ensure this path is correct

const AuthContext = createContext();

const TYPES = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  REGISTER_START: 'REGISTER_START',
  REGISTER_SUCCESS: 'REGISTER_SUCCESS',
  REGISTER_FAILURE: 'REGISTER_FAILURE',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_AUTH_LOADING: 'SET_AUTH_LOADING',
};

const authReducer = (state, action) => {
  switch (action.type) {
    case TYPES.LOGIN_START:
    case TYPES.REGISTER_START:
      return { ...state, loading: true, error: null };
    case TYPES.LOGIN_SUCCESS:
    case TYPES.REGISTER_SUCCESS:
      return { ...state, loading: false, user: action.payload, error: null };
    case TYPES.LOGIN_FAILURE:
    case TYPES.REGISTER_FAILURE:
      return { ...state, loading: false, error: action.payload, user: null };
    case TYPES.LOGOUT:
      return { ...state, user: null, error: null };
    case TYPES.CLEAR_ERROR:
      return { ...state, error: null };
    case TYPES.SET_AUTH_LOADING:
      return { ...state, authLoading: action.payload };
    default:
      return state;
  }
};

const initialState = {
  user: null,
  loading: false,
  authLoading: true, // Start as true until bootstrap is complete
  error: null,
};

// Storage helpers (remember me = localStorage, otherwise sessionStorage)
const getStored = (key) => localStorage.getItem(key) || sessionStorage.getItem(key);
const setStored = (key, value, remember) => (remember ? localStorage : sessionStorage).setItem(key, value);
const removeStoredKeys = (keys) => {
  for (const k of keys) {
    try { localStorage.removeItem(k); } catch (_) { }
    try { sessionStorage.removeItem(k); } catch (_) { }
  }
};

const AUTH_TOKEN_KEY = 'authToken';
const USER_DATA_KEY = 'userData';

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const getToken = useCallback(() => {
    // Support legacy key 'token' in addition to 'authToken'
    return getStored(AUTH_TOKEN_KEY) || getStored('token');
  }, []);
  const getAuthHeader = useCallback(() => {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [getToken]);

  // Bootstrap auth from storage and validate with backend (/me)
  useEffect(() => {
    const bootstrap = async () => {
      dispatch({ type: TYPES.SET_AUTH_LOADING, payload: true });
      try {
        const token = getToken();
        const userDataRaw = getStored(USER_DATA_KEY) || getStored('user'); // support legacy 'user'

        if (!token) {
          // No token at all; remain logged out
          return;
        }

        // If we have cached user data, optimistically set it
        if (userDataRaw) {
          try {
            const storedUser = JSON.parse(userDataRaw);
            if (storedUser) {
              dispatch({ type: TYPES.LOGIN_SUCCESS, payload: storedUser });
            }
          } catch (_) {
            // ignore JSON parse error, proceed to fetch fresh
          }
        }

        // Validate token and refresh user from backend regardless of cache presence
        const res = await fetch(`${API_BASE_URL}/auth/me`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...getAuthHeader(),
          },
        });

        if (res.ok) {
          const data = await res.json();
          if (data?.user) {
            // Keep storage location (local/session) based on where token was found
            const remember = !!localStorage.getItem(AUTH_TOKEN_KEY) || !!localStorage.getItem('token');
            setStored(USER_DATA_KEY, JSON.stringify(data.user), remember);
            dispatch({ type: TYPES.LOGIN_SUCCESS, payload: data.user });
          }
        } else if (res.status === 401) {
          // Invalid token - clear (also legacy keys)
          removeStoredKeys([AUTH_TOKEN_KEY, USER_DATA_KEY, 'token', 'user']);
          dispatch({ type: TYPES.LOGOUT });
        }
      } catch (error) {
        // On error, do not crash app. Keep optimistic or remain current state.
      } finally {
        dispatch({ type: TYPES.SET_AUTH_LOADING, payload: false });
      }
    };

    bootstrap();
  }, [getAuthHeader, getToken]);

  const login = async (email, password, remember = true) => {
    dispatch({ type: TYPES.LOGIN_START });
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailId: email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        const message = data?.message || 'Login failed';
        dispatch({ type: TYPES.LOGIN_FAILURE, payload: message });
        return { success: false, error: message };
      }

      const { token, user } = data || {};
      if (!token || !user) {
        dispatch({ type: TYPES.LOGIN_FAILURE, payload: 'Invalid server response' });
        return { success: false, error: 'Invalid server response' };
      }

      setStored(AUTH_TOKEN_KEY, token, remember);
      setStored(USER_DATA_KEY, JSON.stringify(user), remember);
      dispatch({ type: TYPES.LOGIN_SUCCESS, payload: user });
      return { success: true, user };
    } catch (error) {
      dispatch({ type: TYPES.LOGIN_FAILURE, payload: 'Login failed' });
      return { success: false, error: 'Login failed' };
    }
  };

  const register = async ({ name, email, phone, password, role, userType }, remember = true) => {
    dispatch({ type: TYPES.REGISTER_START });
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          emailId: email,
          phone,
          password,
          role,
          userType,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const message = data?.message || 'Registration failed';
        dispatch({ type: TYPES.REGISTER_FAILURE, payload: message });
        return { success: false, error: message };
      }

      // Auto-login after successful registration
      const loginResult = await login(email, password, remember);
      if (!loginResult.success) {
        // Registration success but login failed; keep user logged out
        return { success: true, warning: 'Registered but auto-login failed. Please sign in.' };
      }

      dispatch({ type: TYPES.REGISTER_SUCCESS, payload: loginResult.user });
      return { success: true, user: loginResult.user };
    } catch (error) {
      dispatch({ type: TYPES.REGISTER_FAILURE, payload: 'Registration failed' });
      return { success: false, error: 'Registration failed' };
    }
  };

  const logout = async () => {
    try {
      // Best-effort server logout to invalidate token
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
      });
    } catch (_) {
      // ignore network errors
    } finally {
      removeStoredKeys([AUTH_TOKEN_KEY, USER_DATA_KEY]);
      dispatch({ type: TYPES.LOGOUT });
    }
  };

  // (OTP flow removed for now; will be added in next phase)

  // (OTP flow removed for now; will be added in next phase)

  // Forgot password - simple email-only flow
  const forgotPassword = async (email) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailId: email }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data?.message || 'Failed to request password reset' };
      }
      return { success: true, data };
    } catch (_) {
      return { success: false, error: 'Failed to request password reset' };
    }
  };

  const resetPassword = async (token, password) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data?.message || 'Failed to reset password' };
      }
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Failed to reset password' };
    }
  };

  const updateProfile = async (payload = {}) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data?.message || 'Failed to update profile' };
      }
      if (data?.user) {
        const remember = !!localStorage.getItem(AUTH_TOKEN_KEY);
        setStored(USER_DATA_KEY, JSON.stringify(data.user), remember);
        dispatch({ type: TYPES.LOGIN_SUCCESS, payload: data.user });
      }
      return { success: true, data: data?.user || null };
    } catch (_) {
      return { success: false, error: 'Failed to update profile' };
    }
  };



  const clearError = useCallback(() => {
    dispatch({ type: TYPES.CLEAR_ERROR });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        loading: state.loading,
        authLoading: state.authLoading,
        error: state.error,
        login,
        logout,
        register,
        forgotPassword,
        resetPassword,
        updateProfile,
        clearError,
        isAuthenticated: !!state.user,
        getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};