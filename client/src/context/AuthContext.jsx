import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Check whether a session already exists.
  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const currentUser = await authService.getCurrentUser();
      setUser(currentUser || null);

      return currentUser || null;
    } catch (err) {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Check the session when the application starts.
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Login.
  const login = useCallback(async (credentials) => {
    try {
      setLoading(true);
      setError("");

      const result = await authService.login(credentials);

      const authenticatedUser =
        result?.user || (await authService.getCurrentUser());

      if (!authenticatedUser) {
        throw new Error("Unable to retrieve your account information.");
      }

      setUser(authenticatedUser);

      return authenticatedUser;
    } catch (err) {
      setError(err.message || "Login failed.");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update the authenticated user's information locally.
  const updateUser = useCallback((updatedUser) => {
    setUser((currentUser) => {
      if (!currentUser) return updatedUser;

      return {
        ...currentUser,
        ...updatedUser,
      };
    });
  }, []);

  // Logout.
  const logout = useCallback(async () => {
    try {
      setError("");
      await authService.logout();
    } catch (err) {
      setError(err.message || "Logout failed.");
      throw err;
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      isAuthenticated: Boolean(user),
      login,
      logout,
      checkAuth,
      updateUser,
    }),
    [
      user,
      loading,
      error,
      login,
      logout,
      checkAuth,
      updateUser,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
}

export default AuthContext;
