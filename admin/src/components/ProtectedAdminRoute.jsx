import { Navigate } from "react-router-dom";

const ProtectedAdminRoute = ({ children }) => {
  const token = localStorage.getItem("adminToken");
  const adminStr = localStorage.getItem("admin");
  let admin = null;

  try {
    admin = adminStr ? JSON.parse(adminStr) : null;
  } catch (e) {
    console.error("Error parsing admin data:", e);
  }

  // Not logged in → Go to login page
  if (!token || !admin) {
    // Clear any invalid data
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    localStorage.removeItem("isAdmin");
    return <Navigate to="/" replace />;
  }

  // Check if admin role is valid
  if (admin.role !== "admin" && admin.role !== "superadmin") {
    // Clear invalid admin data
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    localStorage.removeItem("isAdmin");
    return <Navigate to="/" replace />;
  }

  // Allowed - user is authenticated and has admin role
  return children;
};

export default ProtectedAdminRoute;
