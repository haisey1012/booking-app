import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Popconfirm, Tag } from 'antd';
import axios from 'axios';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';

const { Option } = Select;

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${process.env.REACT_APP_API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(data);
    } catch (error) {
      message.error('SYSTEM ERROR: UNABLE TO FETCH REGISTRY');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${process.env.REACT_APP_API_URL}/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('PERSONNEL REMOVED');
      fetchUsers();
    } catch (error) {
      message.error('OPERATION FAILED');
    }
  };

  const handleAddUser = async (values) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${process.env.REACT_APP_API_URL}/users`, values, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success('PERSONNEL ADDED');
      setIsModalVisible(false);
      form.resetFields();
      fetchUsers();
    } catch (error) {
      message.error(error.response?.data?.message || 'OPERATION FAILED');
    }
  };

  const columns = [
    {
      title: 'ID_REF',
      dataIndex: 'id',
      key: 'id',
      render: (text) => <span style={{ color: '#666' }}>#{text}</span>
    },
    {
      title: 'IDENTITY',
      dataIndex: 'username',
      key: 'username',
      render: (text) => <span style={{ fontWeight: 'bold', color: '#fff' }}>{text}</span>
    },
    {
      title: 'CLEARANCE LEVEL',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        role === 'admin' 
        ? <Tag color="#ff3366" style={{ background: 'transparent', border: '1px solid #ff3366', color: '#ff3366', borderRadius: 0 }}>ADMIN</Tag> 
        : <Tag color="default" style={{ background: 'transparent', border: '1px solid #666', color: '#666', borderRadius: 0 }}>USER</Tag>
      ),
    },
    {
      title: 'PROTOCOL',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Popconfirm 
            title="CONFIRM DELETION?" 
            onConfirm={() => handleDelete(record.id)}
            okText="EXECUTE"
            cancelText="CANCEL"
          >
            <Button 
                type="text" 
                danger 
                disabled={record.username === 'admin'}
                icon={<DeleteOutlined />}
            >
                PURGE
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ height: '100%' }}>
      <div style={{ marginBottom: 24, borderBottom: '1px solid #333', paddingBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'end' }}>
        <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#fff' }}>PERSONNEL REGISTRY</h1>
            <div style={{ color: '#666', fontSize: '0.8rem' }}>ACTIVE AGENT DATABASE</div>
        </div>
        <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => setIsModalVisible(true)}
            style={{ background: 'transparent', border: '1px solid #ccff00', color: '#ccff00', borderRadius: 0 }}
        >
          REGISTER AGENT
        </Button>
      </div>
      
      <div style={{ border: '1px solid #333', background: '#0a0a0a' }}>
        <Table 
            columns={columns} 
            dataSource={users} 
            rowKey="id" 
            loading={loading} 
            pagination={{ pageSize: 8 }}
            size="middle"
        />
      </div>

      <Modal
        title="NEW PERSONNEL ENTRY"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={() => form.submit()}
        centered
      >
        <Form form={form} layout="vertical" onFinish={handleAddUser}>
          <Form.Item
            name="username"
            label="Identity"
            rules={[{ required: true, message: 'Identity required' }]}
          >
            <Input style={{ background: '#000', border: '1px solid #333', color: '#fff' }} />
          </Form.Item>
          <Form.Item
            name="password"
            label="Passcode"
            rules={[{ required: true, message: 'Passcode required' }]}
          >
            <Input.Password style={{ background: '#000', border: '1px solid #333', color: '#fff' }} />
          </Form.Item>
          <Form.Item
            name="role"
            label="Clearance"
            initialValue="user"
          >
            <Select dropdownStyle={{ background: '#111' }}>
              <Option value="user">User</Option>
              <Option value="admin">Admin</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagement;
