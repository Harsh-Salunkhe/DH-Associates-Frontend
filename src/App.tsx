import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PublicLayout from "./components/PublicLayout";
import Home from "./pages/public/Home";
import About from "./pages/public/About";
import Services from "./pages/public/Services";
import Contact from "./pages/public/Contact";
import Login from "./pages/Login";
import Dashboard from "./pages/dashboard";
import Portal from "./pages/portal";
import ProtectedRoute from "./components/protectedroute";
import PFCalculator from "./pages/public/PFCalculator";
import Employees from "./pages/employee";
import AdminEmployee from "./pages/adminEmployee";
import AdminClient from "./pages/AdminClients";
import ClientGen from "./pages/ClientGen";
import MonthlyReport from "./pages/monthlyReport";
import AdminReports from "./pages/adminReports";
import AdminEmployeeReport from "./pages/AdminEmployeeReport";
import AdminClientReport from "./pages/AdminClientReport";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public site — wrapped in PublicLayout */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/calculators/pf" element={<PFCalculator />} />
        </Route>

        {/* Login — standalone, no public layout */}
        <Route path="/login" element={<Login />} />
        <Route
  path="/employees"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <Employees />
    </ProtectedRoute>
  }
/>
        {/* Private — behind auth */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "EMPLOYEE"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal"
          element={
            <ProtectedRoute allowedRoles={["CLIENT"]}>
              <Portal />
            </ProtectedRoute>
          }
        />
                <Route
          path="/admin/employees/:id"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminEmployee />
            </ProtectedRoute>
          }
        />
           <Route
          path="/admin/clients/:id"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminClient />
            </ProtectedRoute>
          }
        />
                <Route
          path="/admin/clients"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <ClientGen />
            </ProtectedRoute>
          }
        />
                <Route
          path="/report"
          element={
            <ProtectedRoute allowedRoles={["CLIENT", "EMPLOYEE"]}>
              <MonthlyReport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminReports />
            </ProtectedRoute>
          }
        />
                <Route
          path="/admin/reports/employees/:id"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminEmployeeReport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports/clients/:id"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminClientReport />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;