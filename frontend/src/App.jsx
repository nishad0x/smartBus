import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Welcome from "./pages/Welcome";
import CommuterSearch from "./pages/CommuterSearch";
import RequireAuth from "./components/RequireAuth";
import OperatorDemo from "./pages/OperatorDemo";
import AdminDashboard from "./pages/AdminDashboard";
import UnifiedDashboard from "./pages/UnifiedDashboard";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import PublicRoute from "./components/PublicRoute";
import MainLayout from "./components/MainLayout";
import Timetable from "./pages/Timetable";
import HrtcServices from "./pages/HrtcServices";

function PublicTrackRoute() {
  const { user, role } = useAuth();
  return (
    <MainLayout>
      <CommuterSearch user={user} role={role} />
    </MainLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Commuter Routes (No login barrier to track buses) */}
          <Route path="/" element={<Navigate to="/welcome" replace />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/track" element={<PublicTrackRoute />} />
          <Route path="/timetable" element={<Timetable />} />
          <Route path="/services" element={<HrtcServices />} />
          <Route path="/login" element={<PublicRoute restricted={true}><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute restricted={true}><Register /></PublicRoute>} />

          {/* Commuter shortcuts */}
          <Route path="/map" element={<Navigate to="/track" replace />} />
          <Route path="/routes" element={<Navigate to="/track" replace />} />
          <Route path="/alerts" element={<Navigate to="/track" replace />} />
          <Route path="/bus/:busId" element={<Navigate to="/track" replace />} />

          {/* Role-Aware Authenticated Routes */}
          <Route
            path="/*"
            element={
              <RequireAuth>
                <MainLayout>
                  <Routes>
                    <Route path="dashboard" element={<UnifiedDashboard />} />
                    <Route path="app" element={<Navigate to="/dashboard" replace />} />

                    <Route
                      path="operator/*"
                      element={
                        <RequireAuth allowedRoles={["operator", "admin"]}>
                          <Routes>
                            <Route path="bus" element={<OperatorDemo />} />
                            <Route path="telemetry" element={<OperatorDemo />} />
                            <Route path="status" element={<OperatorDemo />} />
                            <Route path="*" element={<OperatorDemo />} />
                          </Routes>
                        </RequireAuth>
                      }
                    />

                    <Route
                      path="admin/*"
                      element={
                        <RequireAuth allowedRoles={["admin"]}>
                          <Routes>
                            <Route path="users" element={<AdminDashboard />} />
                            <Route path="logs" element={<AdminDashboard />} />
                            <Route path="routes" element={<AdminDashboard />} />
                            <Route path="*" element={<AdminDashboard />} />
                          </Routes>
                        </RequireAuth>
                      }
                    />

                    <Route path="*" element={<Navigate to="/track" replace />} />
                  </Routes>
                </MainLayout>
              </RequireAuth>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
