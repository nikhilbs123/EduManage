
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token || !["ADMIN", "STUDENT"].includes(role)) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to={role === "ADMIN" ? "/" : "/student"} replace />;
  }

  return children;
}

export default ProtectedRoute;
