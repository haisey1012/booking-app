import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Select, Button, Modal, Form, Input, DatePicker, message, Row, Col, Table, Tag } from 'antd';
import moment from 'moment';
import { EnvironmentOutlined, UserOutlined, FileTextOutlined } from '@ant-design/icons';
import './RoomBooking.css';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { TextArea } = Input;

const RoomBooking = () => {
    const [rooms, setRooms] = useState([]);
    const [bookings, setBookings] = useState([]); // My bookings
    const [roomBookings, setRoomBookings] = useState([]); // Bookings for selected room
    const [selectedRoomId, setSelectedRoomId] = useState(null);
    const [isModalVisible, setIsModalVisible] = useState(false);
    // eslint-disable-next-line no-unused-vars
    const [selectedDate, setSelectedDate] = useState(moment());
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();

    const API_URL = process.env.REACT_APP_API_URL;

    const fetchRooms = async () => {
        try {
            const response = await axios.get(`${API_URL}/rooms`);
            setRooms(response.data);
            if (response.data.length > 0 && !selectedRoomId) {
                setSelectedRoomId(response.data[0].id);
            }
        } catch (error) {
            message.error('Error fetching rooms');
        }
    };

    const fetchUserBookings = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                message.error('No authentication token found. Please login again.');
                return;
            }
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await axios.get(`${API_URL}/bookings/my`, config);
            setBookings(response.data);
        } catch (error) {
            console.error('Error fetching user bookings:', error);
            message.error('Failed to load booking history. Please try refreshing.');
        } finally {
            setLoading(false);
        }
    };

    const fetchRoomBookings = async (roomId) => {
        if (!roomId) return;
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await axios.get(`${API_URL}/rooms/${roomId}/bookings`, config);
            setRoomBookings(response.data);
        } catch (error) {
            console.error('Error fetching room bookings:', error);
        }
    };

    useEffect(() => {
        fetchRooms();
        fetchUserBookings();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (selectedRoomId) {
            fetchRoomBookings(selectedRoomId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedRoomId]);

    const handleRoomChange = (value) => {
        setSelectedRoomId(value);
    };

    const getRoomName = (id) => {
        const room = rooms.find(r => r.id === id);
        return room ? room.name : 'Unknown Room';
    };

    const dateCellRender = (value) => {
        const listData = roomBookings.filter(booking => {
            const start = moment(booking.startTime);
            return value.isSame(start, 'day');
        });

        return (
            <div className="events-container">
                {listData.map(item => (
                    <div key={item.id} className="booking-item">
                         <div className="booking-item-header">
                            <span className="booking-time">{moment(item.startTime).format('HH:mm')} - {moment(item.endTime).format('HH:mm')}</span>
                         </div>
                         <div className="booking-user">
                            <UserOutlined style={{ marginRight: 4, fontSize: '0.6rem' }} /> 
                            {item.User ? item.User.username : 'Unknown'}
                         </div>
                         {item.description && (
                            <div className="booking-desc">
                                {item.description}
                            </div>
                         )}
                    </div>
                ))}
            </div>
        );
    };
    
    const onSelectDate = (value) => {
        setIsModalVisible(true);
        
        const defaultStart = value.clone().hour(9).minute(0).second(0);
        const defaultEnd = value.clone().hour(10).minute(0).second(0);
        
        form.setFieldsValue({
            roomId: selectedRoomId,
            startTime: defaultStart,
            endTime: defaultEnd
        });
    };

    const handleCancel = () => {
        setIsModalVisible(false);
        form.resetFields();
    };

    const onFinish = async (values) => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const { startTime, endTime } = values;

            const bookingData = {
                roomId: values.roomId,
                startTime: startTime.toISOString(),
                endTime: endTime.toISOString(),
                description: values.description
            };

            await axios.post(`${API_URL}/bookings`, bookingData, config);
            message.success('Booking successfully created!');
            handleCancel();
            // Refresh both lists
            await Promise.all([
                fetchUserBookings(),
                fetchRoomBookings(selectedRoomId)
            ]);
        } catch (error) {
            message.error(error.response?.data?.message || 'Booking failed');
        }
    };

    const bookingColumns = [
        {
            title: 'Room',
            dataIndex: ['Room', 'name'],
            key: 'roomName',
            render: (text) => <span style={{ fontWeight: 600, color: '#6C2888' }}>{text}</span>
        },
        {
            title: 'Booked By',
            dataIndex: ['User', 'username'],
            key: 'username',
            render: (text) => <span style={{ fontWeight: 500 }}>{text || 'Me'}</span>
        },
        {
            title: 'Time',
            key: 'datetime',
            render: (_, record) => (
                <span>
                    <div style={{ fontWeight: 500 }}>{moment(record.startTime).format('MMM DD, YYYY')}</div>
                    <div style={{ color: '#888', fontSize: '12px' }}>
                        {moment(record.startTime).format('HH:mm')} - {moment(record.endTime).format('HH:mm')}
                    </div>
                </span>
            )
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            render: (text) => text || <span style={{ color: '#ccc' }}>-</span>
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (text) => <Tag color={text === 'confirmed' ? 'purple' : 'default'}>{text ? text.toUpperCase() : 'PENDING'}</Tag>,
        },
    ];

    return (
        <div className="room-booking-container">
            
            {/* Control Bar */}
            <div className="page-header">
                <div className="page-title-wrapper">
                    <h1 className="page-title">Dashboard</h1>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ color: '#666', fontWeight: 500 }}>Current View:</span>
                    <Select 
                        style={{ width: 220 }} 
                        value={selectedRoomId}
                        onChange={handleRoomChange}
                        className="custom-select"
                    >
                        {rooms.map(room => (
                            <Option key={room.id} value={room.id}>{room.name}</Option>
                        ))}
                    </Select>
                </div>
            </div>

            {/* FULL WIDTH CALENDAR */}
            <div className="calendar-wrapper">
                <div className="calendar-gradient-border"></div>
                <div className="calendar-content">
                    <div className="section-title">
                        Master Schedule: {getRoomName(selectedRoomId)}
                    </div>
                    <Calendar 
                        className="custom-calendar-card"
                        dateCellRender={dateCellRender} 
                        onSelect={onSelectDate}
                        fullscreen={false}
                    />
                </div>
            </div>
            
            {/* FULL WIDTH BOOKINGS TABLE */}
            <div className="bookings-wrapper" style={{ marginTop: 30 }}>
                 <div className="sidebar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>My Bookings History ({bookings.length})</span>
                    <Button type="default" size="small" onClick={fetchUserBookings} loading={loading}>
                        Refresh
                    </Button>
                 </div>
                
                <Table 
                    dataSource={bookings} 
                    columns={bookingColumns} 
                    rowKey="id"
                    loading={loading}
                    pagination={{ pageSize: 5 }}
                    className="custom-table"
                    style={{ padding: 20 }}
                />
            </div>

            {/* Booking Modal */}
            <Modal
                title="Book a Room"
                open={isModalVisible}
                onCancel={handleCancel}
                footer={null}
                centered
                width={450}
                className="booking-modal"
            >
                 <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                >
                    <Form.Item name="roomId" hidden>
                        <Input />
                    </Form.Item>
                    
                    <Form.Item label="Room">
                        <Input 
                            value={rooms.find(r => r.id === selectedRoomId)?.name} 
                            disabled 
                            prefix={<EnvironmentOutlined style={{color: '#6C2888'}}/>}
                            className="custom-input"
                        />
                    </Form.Item>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="startTime"
                                label="Start Time"
                                rules={[{ required: true, message: 'Select start time' }]}
                            >
                                <DatePicker
                                    showTime={{ format: 'HH:mm' }}
                                    format="YYYY-MM-DD HH:mm"
                                    style={{ width: '100%' }}
                                    className="custom-range-picker"
                                    placeholder="Start Date & Time"
                                />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                             <Form.Item
                                name="endTime"
                                label="End Time"
                                rules={[{ required: true, message: 'Select end time' }]}
                            >
                                <DatePicker
                                    showTime={{ format: 'HH:mm' }}
                                    format="YYYY-MM-DD HH:mm"
                                    style={{ width: '100%' }}
                                    className="custom-range-picker"
                                    placeholder="End Date & Time"
                                />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        name="description"
                        label="Purpose / Content"
                        rules={[{ required: true, message: 'Please enter the booking purpose' }]}
                    >
                        <TextArea 
                            rows={3} 
                            placeholder="e.g., Team Weekly Sync"
                            className="custom-textarea"
                        />
                    </Form.Item>

                    <Form.Item>
                        <Button 
                            htmlType="submit" 
                            block 
                            className="submit-button"
                        >
                            Confirm Booking
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default RoomBooking;