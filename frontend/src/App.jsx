// src/App.jsx — Root router with protected routes
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider }         from './context/ToastContext';

import Login      from './pages/Login';
import Dashboard  from './pages/Dashboard';
import Members    from './pages/Members';
import Trainers   from './pages/Trainers';
import Attendance from './pages/Attendance';
import Equipment  from './pages/Equipment';
import Payments   from './pages/Payments';
import ActivityLog from './pages/ActivityLog';
import MLPredict  from './pages/MLPredict';

// Guard for authenticated routes
const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard"  element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/members"    element={<PrivateRoute><Members /></PrivateRoute>} />
      <Route path="/trainers"   element={<PrivateRoute><Trainers /></PrivateRoute>} />
      <Route path="/attendance" element={<PrivateRoute><Attendance /></PrivateRoute>} />
      <Route path="/equipment"  element={<PrivateRoute><Equipment /></PrivateRoute>} />
      <Route path="/payments"   element={<PrivateRoute><Payments /></PrivateRoute>} />
      <Route path="/activity"   element={<PrivateRoute><ActivityLog /></PrivateRoute>} />
      <Route path="/ml"         element={<PrivateRoute><MLPredict /></PrivateRoute>} />
      <Route path="*"           element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
