import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { jwtDecode } from "jwt-decode";
import * as authApi from "../api/auth.js";
import { CONFIG } from "../config.js";

const AuthContext = createContext(null);

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(CONFIG.USER_KEY);
    const user = raw ? JSON.parse(raw) : null;
    const token = localStorage.getItem(CONFIG.TOKEN_KEY);
    if (token && user) {
        const decoded = jwtDecode(token);
        user.roleId = decoded.roleId;
    }
    return user;
  } catch {
    return null;
  }
}

function saveSession(token, user) {
  try {
    const decoded = jwtDecode(token);
    user.roleId = decoded.roleId;
  } catch (e) {}
  localStorage.setItem(CONFIG.TOKEN_KEY, token);
  localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!localStorage.getItem(CONFIG.TOKEN_KEY)
  );

  const login = useCallback(async (email, password) => {
    const data = await authApi.login(email, password);
    if (data.token) {
      const u = data.user ?? { email };
      saveSession(data.token, u);
      setUser(u);
      setIsLoggedIn(true);
    }
  }, []);

  const register = useCallback(async (username, email, password) => {
    const data = await authApi.register(username, email, password);
    if (data.token) {
      const u = data.user ?? { username, email };
      saveSession(data.token, u);
      setUser(u);
      setIsLoggedIn(true);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(CONFIG.TOKEN_KEY);
    localStorage.removeItem(CONFIG.USER_KEY);
    setUser(null);
    setIsLoggedIn(false);
  }, []);

  const fetchProfile = useCallback(async () => {
    const profile = await authApi.getProfile();
    if (profile) {
      localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(profile));
      setUser(profile);
    }
    return profile;
  }, []);

  const value = useMemo(
    () => ({ user, isLoggedIn, login, register, logout, fetchProfile }),
    [user, isLoggedIn, login, register, logout, fetchProfile]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
