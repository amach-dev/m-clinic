import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import PermissionRoute from "./components/auth/PermissionRoute";
import AppLayout from "./components/layout/AppLayout";

import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import DoctorProfile from "./pages/DoctorProfile";
import DoctorTimeOffs from "./pages/DoctorTimeOffs";
import PatientProfile from "./pages/PatientProfile";
import Appointments from "./pages/Appointments";
import AppointmentDetails from "./pages/AppointmentDetails";
import Billing from "./pages/Billing";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Setup from "./pages/Setup";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";

import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import ClinicSettings from "./pages/settings/ClinicSettings";
import AppearanceSettings from "./pages/settings/AppearanceSettings";
import BackupsSettings from "./pages/settings/BackupsSettings";
import AboutSettings from "./pages/settings/AboutSettings";
import UsersSettings from "./pages/settings/UsersSettings";

import Unauthorized from "./pages/Unauthorized";
import ServerConnectionSkeleton from "./components/ui/ServerConnectionSkeleton";
import { PERMISSIONS } from "./constants/permissions";

export default function App({ serverConnected }) {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* =========================
              Public Routes
          ========================= */}

          <Route
            path="/setup"
            element={
              serverConnected
                ? <Setup />
                : <ServerConnectionSkeleton />
            }
          />
          <Route path="/login" element={<Login />} />

          {/* =========================
              Protected Application
          ========================= */}

          <Route
            element={<ProtectedRoute serverConnected={serverConnected} />}
          >
            <Route element={<AppLayout serverConnected={serverConnected} />}>
              {/* Dashboard */}
                <Route path="/" element={<Dashboard />} />

              {/* Patients */}
              <Route element={<PermissionRoute permission={PERMISSIONS.PATIENTS.VIEW} />}>
                <Route path="patients" element={<Patients />} />
                <Route path="patients/:id" element={<PatientProfile />} />
              </Route>

              {/* Doctors */}
              <Route
                element={
                  <PermissionRoute permission={PERMISSIONS.DOCTORS.DOCTORS_VIEW} />
                }
              >
                <Route path="doctors" element={<Doctors />} />
                <Route path="doctors/:id" element={<DoctorProfile />} />
              </Route>

              <Route
                element={
                  <PermissionRoute
                    permission={
                      PERMISSIONS.DOCTOR_TIME_OFF.DOCTOR_TIME_OFF_VIEW
                    }
                  />
                }
              >
                <Route
                  path="doctor-time-offs"
                  element={<DoctorTimeOffs />}
                />
              </Route>

              {/* Appointments */}
              <Route
                element={<PermissionRoute permission={PERMISSIONS.APPOINTMENTS.VIEW} />}
              >
                <Route path="appointments" element={<Appointments />} />

                <Route
                  path="appointments/:id"
                  element={<AppointmentDetails />}
                />
              </Route>

              {/* Billing */}
              <Route element={<PermissionRoute permission={PERMISSIONS.BILLING.VIEW} />}>
                <Route path="billing" element={<Billing />} />
              </Route>

              {/* Settings */}
                <Route path="settings" element={<Settings />}>
                  <Route index element={<Navigate to="clinic" replace />} />

                  <Route path="clinic" element={<ClinicSettings />} />

                  <Route path="appearance" element={<AppearanceSettings />} />

                  <Route path="about" element={<AboutSettings />} />



                  <Route element={<PermissionRoute permission={PERMISSIONS.SETTINGS.MANAGE} />}>
                    <Route path="backups" element={<BackupsSettings />} />
                  </Route>

                  <Route element={<PermissionRoute permission={PERMISSIONS.USERS.VIEW} />}>
                    <Route path="users" element={<UsersSettings />} />
                  </Route>

                </Route>

              {/* Reports */}
              <Route element={<PermissionRoute permission={PERMISSIONS.REPORTS.VIEW} />}>
                <Route path="reports" element={<Reports />} />
              </Route>

              {/* Profile */}
              <Route path="profile" element={<Profile />} />

              {/* Notifications */}
              <Route element={<PermissionRoute permission={PERMISSIONS.NOTIFICATIONS.VIEW} />}>
                <Route path="notifications" element={<Notifications />} />
              </Route>
            </Route>
          </Route>

          {/* Unauthorized */}
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Unknown route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
