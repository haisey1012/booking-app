import React from 'react';
import { Form, Input, Button, message } from 'antd';
import { UserOutlined, LockOutlined, ArrowRightOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      const { data } = await axios.post(`${process.env.REACT_APP_API_URL}/auth/login`, values);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      message.success('Welcome back!');
      if (data.role === 'admin') {
        navigate('/admin/users');
      } else {
          message.info("User login successful. Redirecting...");
           navigate('/admin/users');
      }
    } catch (error) {
      message.error('Access Denied: Invalid Credentials');
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh', 
      background: 'linear-gradient(135deg, #ffffff 0%, #ffe6f2 100%)',
      fontFamily: "'Poppins', sans-serif"
    }}>
      <div style={{ 
        width: 400, 
        padding: '50px', 
        background: '#fff',
        borderRadius: '20px',
        boxShadow: '0 10px 30px rgba(108, 40, 136, 0.1)',
        textAlign: 'center'
      }}>
        
        <div style={{ marginBottom: 40 }}>
            <h1 style={{ 
              margin: 0, 
              fontSize: '1.8rem', 
              color: '#6C2888', 
              fontWeight: '700'
            }}>Booking Room Quanterm</h1>
            <p style={{ color: '#999', fontSize: '0.9rem', marginTop: 10 }}>Please sign in to continue</p>
        </div>

        <Form
          name="normal_login"
          className="login-form"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          size="large"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: 'Please enter your username' }]}
          >
            <Input 
              prefix={<UserOutlined style={{ color: '#6C2888' }} />} 
              placeholder="Username" 
              style={{ 
                borderRadius: '10px', 
                border: '1px solid #eee',
                padding: '10px 15px'
              }}
            />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Please enter your password' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#6C2888' }} />}
              placeholder="Password"
              style={{ 
                borderRadius: '10px', 
                border: '1px solid #eee',
                padding: '10px 15px'
              }}
            />
          </Form.Item>

          <Form.Item>
            <Button 
                htmlType="submit" 
                block
                style={{ 
                    background: '#6C2888', 
                    borderColor: '#6C2888', 
                    color: '#fff',
                    height: '50px',
                    fontSize: '1rem',
                    borderRadius: '10px',
                    marginTop: '10px',
                    fontWeight: '600',
                    boxShadow: '0 4px 15px rgba(108, 40, 136, 0.3)'
                }}
            >
              LOGIN <ArrowRightOutlined />
            </Button>
          </Form.Item>
        </Form>
        
        <div style={{ marginTop: 30, color: '#aaa', fontSize: '0.8rem' }}>
            &copy; 2025 Quanterm Booking System
        </div>
      </div>
    </div>
  );
};

export default Login;