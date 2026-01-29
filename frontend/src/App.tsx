import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";

import Landing from "@/pages/Landing";
import { Login } from "@/pages/auth/Login";
import { AdminLogin } from "@/pages/admin/Login";

import AdminLayout from "@/layout/AdminLayout";
import CenterLayout from "@/layout/CenterLayout";
import Dashboard from "@/pages/admin/Dashboard";
import TutionCenter from "./pages/admin/tution-center/TutionCenter";
import TutionCenters from "./pages/admin/tution-center/TutionCenters";
import Students from "./pages/admin/student/Students";

function PublicStack() {
  const { isAuthenticated, user } = useAuthStore();

  // If logged in → block public stack
  if (isAuthenticated && user) {
    if (user.role === "ADMIN") {
      return <Navigate to="/app/admin/dashboard" replace />;
    }
    if (user.role === "CENTER") {
      return <Navigate to="/app/center/dashboard" replace />;
    }
  }

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function ProtectedStack() {
  const { isAuthenticated, user } = useAuthStore();

  // If NOT logged in → block protected stack
  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  return (
    <Routes>
      {/* ADMIN STACK */}
      {user.role === "ADMIN" && (
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="tution-centers" element={<TutionCenters />} />
          <Route path="tution-centers/:id" element={<TutionCenter />} />
          <Route path="students" element={<Students />} />
        </Route>
      )}

      {/* CENTER STACK */}
      {user.role === "CENTER" && (
        <Route path="/center" element={<CenterLayout />}>
          <Route path="dashboard" element={<div>Center Dashboard</div>} />
        </Route>
      )}

      {/* Fallback */}
      <Route
        path="*"
        element={
          user.role === "ADMIN" ? (
            <Navigate to="/app/admin/dashboard" replace />
          ) : (
            <Navigate to="/app/center/dashboard" replace />
          )
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC STACK */}
        <Route path="/*" element={<PublicStack />} />

        {/* PROTECTED STACK */}
        <Route path="/app/*" element={<ProtectedStack />} />
      </Routes>
    </BrowserRouter>
  );
}