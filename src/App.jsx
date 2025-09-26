import React from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { ConfigProvider, Tabs, Spin, App as AntApp } from 'antd';
import { UserOutlined, DashboardOutlined } from '@ant-design/icons';
import { store, persistor } from './store/store';
import IntervieweeChat from './components/IntervieweeChat';
import InterviewerDashboard from './components/InterviewerDashboard';
import './App.css';

function App() {
  const items = [
    {
      key: '1',
      label: (
        <span>
          <UserOutlined />
          Interviewee
        </span>
      ),
      children: (
        <div style={{ minHeight: '600px' }}>
          <IntervieweeChat />
        </div>
      ),
    },
    {
      key: '2',
      label: (
        <span>
          <DashboardOutlined />
          Interviewer Dashboard
        </span>
      ),
      children: (
        <div style={{ minHeight: '600px' }}>
          <InterviewerDashboard />
        </div>
      ),
    },
  ];

  return (
    <Provider store={store}>
      <PersistGate loading={<Spin size="large" />} persistor={persistor}>
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: '#1890ff',
              borderRadius: 6,
            },
          }}
        >
          <AntApp>
            <div className="min-h-screen bg-gray-50">
              <div className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 py-4">
                  <h1 className="text-2xl font-bold text-gray-900">
                    AI-Powered Interview Assistant
                  </h1>
                  <p className="text-gray-600">
                    Streamlined technical interviews with intelligent assessment
                  </p>
                </div>
              </div>

              <div className="max-w-7xl mx-auto p-4">
                <Tabs
                  defaultActiveKey="1"
                  size="large"
                  className="bg-white rounded-lg"
                  items={items}
                />
              </div>
            </div>
          </AntApp>
        </ConfigProvider>
      </PersistGate>
    </Provider>
  );
}

export default App;