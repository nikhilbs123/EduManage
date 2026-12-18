
import { Routes, Route } from "react-router-dom";
import Departments from "./pages/Departments";
import Settings from "./pages/Settings";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Login from "./pages/Login";
import StudentDashboard from "./pages/StudentDashboard";
import Attendance from "./pages/Attendance";
import Marks from "./pages/Marks";
import StudentResults from "./pages/StudentResults";
import Notices from "./pages/Notices";
import StudentNotices from "./pages/StudentNotices";


import "./App.css";

function AdminLayout() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-layout">
        <Navbar />

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/students" element={<Students />} />

          <Route
            path="/departments"
            element={<Departments />}
          />

          <Route
            path="/settings"
            element={<Settings />}
          />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/marks" element={<Marks />} />
          <Route path="/notices" element={<Notices />} />
          
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
  path="/student/results"
  element={
    <ProtectedRoute allowedRole="STUDENT">
      <StudentResults />
    </ProtectedRoute>
  }
/>
<Route
  path="/student/notices"
  element={
    <ProtectedRoute allowedRole="STUDENT">
      <StudentNotices />
    </ProtectedRoute>
  }
/>

      <Route
        path="/*"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminLayout />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
