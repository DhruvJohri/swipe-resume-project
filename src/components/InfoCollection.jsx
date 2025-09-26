import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, App } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { updateCandidate, addChatMessage } from '../store/candidatesSlice';
import { setPhase } from '../store/interviewSlice';

const { Title, Text } = Typography;

const InfoCollection = ({ candidateId, onComplete }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const { message } = App.useApp();
  
  const dispatch = useDispatch()
  const interview = useSelector(state => state.interview)
  const candidate = useSelector(state => 
    state.candidates.list.find(c => c.id === candidateId)
  )

  const handleSubmit = async (values) => {
    setLoading(true)
    
    try {
      // Update candidate with complete information
      dispatch(updateCandidate({
        id: candidateId,
        ...values
      }))

      // Add welcome message to chat
      dispatch(addChatMessage({
        candidateId,
        message: {
          type: 'bot',
          content: `Hello ${values.name}! Welcome to the Full Stack Developer interview. I'll be asking you 6 questions covering React and Node.js concepts. The difficulty will increase progressively. Let's begin!`
        }
      }))

      message.success('Information collected successfully!')
      onComplete()
      
    } catch (error) {
      message.error('Failed to save information')
    } finally {
      setLoading(false)
    }
  }

  const initialValues = {
    name: candidate?.name || '',
    email: candidate?.email || '',
    phone: candidate?.phone || ''
  }

  return (
    <Card className="max-w-md mx-auto">
      <div className="text-center mb-6">
        <Title level={3}>Complete Your Information</Title>
        <Text type="secondary">
          We need a few more details before starting the interview
        </Text>
      </div>

      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onFinish={handleSubmit}
      >
        {interview.missingFields.includes('name') && (
          <Form.Item
            name="name"
            label="Full Name"
            rules={[{ required: true, message: 'Please enter your full name' }]}
          >
            <Input 
              prefix={<UserOutlined />} 
              placeholder="Enter your full name"
              size="large"
            />
          </Form.Item>
        )}

        {interview.missingFields.includes('email') && (
          <Form.Item
            name="email"
            label="Email Address"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input 
              prefix={<MailOutlined />} 
              placeholder="Enter your email address"
              size="large"
            />
          </Form.Item>
        )}

        {interview.missingFields.includes('phone') && (
          <Form.Item
            name="phone"
            label="Phone Number"
            rules={[{ required: true, message: 'Please enter your phone number' }]}
          >
            <Input 
              prefix={<PhoneOutlined />} 
              placeholder="Enter your phone number"
              size="large"
            />
          </Form.Item>
        )}

        <Form.Item className="mb-0">
          <Button 
            type="primary" 
            htmlType="submit" 
            block 
            size="large"
            loading={loading}
          >
            Start Interview
          </Button>
        </Form.Item>
      </Form>
    </Card>
  )
}

export default InfoCollection