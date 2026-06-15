import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function AdminRoute({ children }) {
  const { user, isLoggedIn } = useAuth();
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (user?.roleId !== 2) return <Navigate to="/access-denied" replace />;
  return children;
}

export function UserRoute({ children }) {
  const { user, isLoggedIn } = useAuth();
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (user?.roleId !== 1 && user?.roleId !== 2) return <Navigate to="/access-denied" replace />;
  return children;
}
