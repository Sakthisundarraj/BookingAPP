import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import BookingCard from "./components/BookingCard";
import Calender from "./components/Calender";
import Listing from "./components/Listing";
import Message from "./components/Message";
import Guest from "./components/Guest";
import SignOut from "./components/SignOut";
import Help from "./components/Help";
import Signup from "./components/Signup";
import Login from "./components/Login";
import Dashboard from "./pages/Dashboard";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";

// Layout WITH Sidebar
const DashboardLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 ml-0 md:ml-64 mt-14 md:mt-0 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
};

// Layout WITHOUT Sidebar
const NoSidebarLayout = ({ children }) => {
  return <div>{children}</div>;
};

const App = () => {
  return (
    <Routes>
      {/* =====================
          PUBLIC ROUTES
      ====================== */}
      <Route
        path="/signup"
        element={
          <NoSidebarLayout>
            <Signup />
          </NoSidebarLayout>
        }
      />

      {/* Root route - login page */}
      {/* Handle both / and empty path for basename compatibility */}
      <Route
        path="/"
        element={
          <NoSidebarLayout>
            <Login />
          </NoSidebarLayout>
        }
      />

      {/* Catch-all for /admin without trailing slash - redirect to login */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

      {/* =====================
          ADMIN PROTECTED ROUTES
      ====================== */}
      <Route
        path="/dashboard"
        element={
          <ProtectedAdminRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedAdminRoute>
        }
      />
      <Route
        path="/booking"
        element={
          <ProtectedAdminRoute>
            <DashboardLayout>
              <BookingCard />
            </DashboardLayout>
          </ProtectedAdminRoute>
        }
      />

      <Route
        path="/calendar"
        element={
          <ProtectedAdminRoute>
            <DashboardLayout>
              <Calender />
            </DashboardLayout>
          </ProtectedAdminRoute>
        }
      />

      <Route
        path="/listing"
        element={
          <ProtectedAdminRoute>
            <DashboardLayout>
              <Listing />
            </DashboardLayout>
          </ProtectedAdminRoute>
        }
      />

      <Route
        path="/messages"
        element={
          <ProtectedAdminRoute>
            <DashboardLayout>
              <Message />
            </DashboardLayout>
          </ProtectedAdminRoute>
        }
      />

      <Route
        path="/guests"
        element={
          <ProtectedAdminRoute>
            <DashboardLayout>
              <Guest />
            </DashboardLayout>
          </ProtectedAdminRoute>
        }
      />

      <Route
        path="/help"
        element={
          <ProtectedAdminRoute>
            <DashboardLayout>
              <Help />
            </DashboardLayout>
          </ProtectedAdminRoute>
        }
      />

      <Route
        path="/logout"
        element={
          <NoSidebarLayout>
            <SignOut />
          </NoSidebarLayout>
        }
      />



    </Routes>
  );
};

export default App;
