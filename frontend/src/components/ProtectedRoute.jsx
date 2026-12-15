import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Box, CircularProgress } from "@mui/material";
export default function ProtectedRoute() {
  const { user, checking } = useAuth();
  if (checking) return <Box className="loading-screen"><CircularProgress /></Box>;
  return user ? <Outlet /> : <Navigate to="/auth" replace />;
}
