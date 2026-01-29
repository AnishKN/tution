import { useAuthStore } from "@/store/auth.store";
import { Navigate, Outlet } from "react-router-dom";

export default function CenterRoute() {
  const user = useAuthStore((state) => state.user);

  return user?.role === "center" ? <Outlet /> : <Navigate to="/login" replace />;
}