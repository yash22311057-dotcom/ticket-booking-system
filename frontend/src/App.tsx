import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AdminDashboard } from './pages/AdminDashboard';
import { OrganizerDashboard } from './pages/OrganizerDashboard';
import { SeatMap } from './components/SeatMap';

const PrivateRoute = ({ children, allowedRoles }: { children: JSX.Element, allowedRoles: string[] }) => {
  const role = localStorage.getItem('role');
  if (!role) return <Navigate to="/login" />;
  if (!allowedRoles.includes(role)) return <Navigate to="/login" />;
  return children;
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/admin" element={
          <PrivateRoute allowedRoles={['ADMIN']}>
            <AdminDashboard />
          </PrivateRoute>
        } />
        
        <Route path="/organizer" element={
          <PrivateRoute allowedRoles={['ORGANIZER']}>
            <OrganizerDashboard />
          </PrivateRoute>
        } />

        <Route path="/event/:id" element={
          <PrivateRoute allowedRoles={['CUSTOMER', 'ADMIN', 'ORGANIZER']}>
            <SeatMap eventId="your-event-id-here" />
          </PrivateRoute>
        } />
        
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;