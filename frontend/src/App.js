import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import Login from './pages/Login';
import DashboardLayout from './components/DashboardLayout';
import UserManagement from './pages/UserManagement';
import RoomBooking from './pages/RoomBooking';
import './App.css';

// Simple Route Protection
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm, // Switch back to Light mode
        token: {
          colorPrimary: '#6C2888', // Purple Primary
          colorBgBase: '#ffffff',
          colorText: '#333333',
          borderRadius: 8,
          fontFamily: "'Poppins', sans-serif",
        },
        components: {
          Button: {
            fontWeight: 600,
            controlHeight: 40,
          },
          Menu: {
            itemSelectedColor: '#6C2888',
            itemSelectedBg: '#f3e5f5', // Light purple background for selected items
          }
        }
      }}
    >
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" />} />
          
          <Route
            path="/admin"
            element={
              <PrivateRoute>
                <DashboardLayout />
              </PrivateRoute>
            }
          >
             <Route path="users" element={<UserManagement />} />
             <Route path="bookings" element={<RoomBooking />} />
          </Route>
        </Routes>
      </Router>
    </ConfigProvider>
  );
}

export default App;