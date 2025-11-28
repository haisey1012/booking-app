import React, { useState } from 'react';
import { Layout, Menu, Button, message, Avatar } from 'antd';
import {
  UserOutlined,
  LogoutOutlined,
  CalendarOutlined,
  BellOutlined,
  AppstoreOutlined
} from '@ant-design/icons';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';

const { Header, Content } = Layout;

const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    message.success('Logged out successfully');
    navigate('/login');
  };

  const menuItems = [
    {
      key: '/admin/bookings',
      icon: <CalendarOutlined />, 
      label: 'Booking Calendar',
      onClick: () => navigate('/admin/bookings'),
    },
    {
        key: '/admin/users',
        icon: <UserOutlined />,
        label: 'User Management',
        onClick: () => navigate('/admin/users'),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <Header style={{ 
          padding: '0 32px', 
          background: '#fff', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          height: 70,
          boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
          position: 'sticky',
          top: 0,
          zIndex: 1000
      }}>
           {/* Left: Logo */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
              <h2 style={{ 
                  color: '#6C2888', 
                  fontWeight: '800', 
                  fontSize: '1.5rem',
                  margin: '0 40px 0 0',
                  letterSpacing: '-0.5px',
                  cursor: 'pointer'
              }} onClick={() => navigate('/admin/bookings')}>
                  Quanterm
              </h2>

              {/* Center: Navigation */}
              <Menu
                mode="horizontal"
                selectedKeys={[location.pathname]}
                items={menuItems}
                style={{ 
                    borderBottom: 'none', 
                    width: '400px',
                    background: 'transparent',
                    fontWeight: 600
                }}
              />
          </div>
          
          {/* Right: User & Logout */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
               <div style={{ fontSize: '0.95rem', fontWeight: '500', color: '#555', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Avatar style={{ backgroundColor: '#fde3cf', color: '#f56a00' }} icon={<UserOutlined />} />
                  {user.username || 'Admin'}
               </div>
              
              <Button 
                  type="text" 
                  icon={<LogoutOutlined />} 
                  onClick={handleLogout} 
                  style={{ color: '#6C2888' }}
              />
          </div>
      </Header>
      
      <Content
        style={{
          margin: '24px auto',
          padding: 0,
          maxWidth: '1600px', // Constrain width for large screens
          width: '95%',
          minHeight: 280,
          background: 'transparent',
        }}
      >
        <Outlet />
      </Content>
    </Layout>
  );
};

export default DashboardLayout;