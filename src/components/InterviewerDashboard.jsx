import React, { useState } from 'react'
import { 
  Card, 
  Table, 
  Input, 
  Select, 
  Button, 
  Tag, 
  Modal, 
  Typography,
  Space,
  Divider,
  Progress,
  List,
  Avatar
} from 'antd'
import { 
  SearchOutlined, 
  EyeOutlined, 
  UserOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  MessageOutlined
} from '@ant-design/icons'
import { useSelector, useDispatch } from 'react-redux'
import { setSelectedCandidate, removeCandidate } from '../store/candidatesSlice'
import { resetInterview } from '../store/interviewSlice'

const { Title, Text } = Typography
const { Option } = Select

const InterviewerDashboard = () => {
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('score')
  const [showDetails, setShowDetails] = useState(false)
  
  const dispatch = useDispatch()
  const candidates = useSelector(state => state.candidates.list)
  const selectedCandidate = useSelector(state => state.candidates.selectedCandidate)
  const interview = useSelector(state => state.interview)

  const filteredCandidates = candidates
    .filter(candidate => {
      const matchesSearch = candidate.name?.toLowerCase().includes(searchText.toLowerCase()) ||
                           candidate.email?.toLowerCase().includes(searchText.toLowerCase())
      const matchesStatus = statusFilter === 'all' || candidate.status === statusFilter
      return matchesSearch && matchesStatus
    })
    .sort((a, b) => {
      if (sortBy === 'score') {
        return (b.score || 0) - (a.score || 0)
      } else if (sortBy === 'date') {
        return new Date(b.createdAt) - new Date(a.createdAt)
      }
      return 0
    })

  const columns = [
    {
      title: 'Candidate',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div>
          <div className="font-medium">{text || 'N/A'}</div>
          <div className="text-sm text-gray-500">{record.email}</div>
        </div>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = {
          pending: 'orange',
          completed: 'green',
          in_progress: 'blue'
        }
        return <Tag color={colors[status] || 'default'}>{status.toUpperCase()}</Tag>
      }
    },
    {
      title: 'Score',
      dataIndex: 'score',
      key: 'score',
      render: (score) => {
        if (!score) return <Text type="secondary">-</Text>
        const color = score >= 70 ? 'success' : score >= 50 ? 'warning' : 'danger'
        return (
          <div className="flex items-center gap-2">
            <Progress 
              type="circle" 
              size={40} 
              percent={score}
              status={color}
            />
            <Text strong>{score}/100</Text>
          </div>
        )
      }
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => new Date(date).toLocaleDateString()
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button 
            type="primary"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetails(record)}
          >
            View Details
          </Button>
          <Button danger onClick={() => handleDelete(record)}>Delete</Button>
        </Space>
      )
    }
  ]

  const handleViewDetails = (candidate) => {
    dispatch(setSelectedCandidate(candidate))
    setShowDetails(true)
  }

  const handleDelete = (candidate) => {
    Modal.confirm({
      title: 'Delete candidate?',
      content: `This will remove ${candidate.name || 'this candidate'} and their chat history from this device.`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        // If deleting the active interviewee, reset interview state
        if (interview.currentCandidateId === candidate.id) {
          dispatch(resetInterview())
        }
        dispatch(removeCandidate(candidate.id))
        if (selectedCandidate?.id === candidate.id) {
          setShowDetails(false)
          dispatch(setSelectedCandidate(null))
        }
      }
    })
  }

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-green-600'
    if (score >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div>
      <Card className="mb-6">
        <Title level={2}>Interview Dashboard</Title>
        <Text type="secondary">
          Manage and review candidate interviews
        </Text>
        
        <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card size="small">
            <div className="flex items-center gap-3">
              <UserOutlined className="text-2xl text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{candidates.length}</div>
                <div className="text-sm text-gray-500">Total Candidates</div>
              </div>
            </div>
          </Card>
          
          <Card size="small">
            <div className="flex items-center gap-3">
              <TrophyOutlined className="text-2xl text-green-500" />
              <div>
                <div className="text-2xl font-bold">
                  {candidates.filter(c => c.status === 'completed').length}
                </div>
                <div className="text-sm text-gray-500">Completed</div>
              </div>
            </div>
          </Card>
          
          <Card size="small">
            <div className="flex items-center gap-3">
              <ClockCircleOutlined className="text-2xl text-orange-500" />
              <div>
                <div className="text-2xl font-bold">
                  {candidates.filter(c => c.status === 'pending').length}
                </div>
                <div className="text-sm text-gray-500">Pending</div>
              </div>
            </div>
          </Card>
          
          <Card size="small">
            <div className="flex items-center gap-3">
              <TrophyOutlined className="text-2xl text-purple-500" />
              <div>
                <div className="text-2xl font-bold">
                  {Math.round(
                    candidates
                      .filter(c => c.score)
                      .reduce((acc, c) => acc + c.score, 0) / 
                    candidates.filter(c => c.score).length || 0
                  )}
                </div>
                <div className="text-sm text-gray-500">Avg Score</div>
              </div>
            </div>
          </Card>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex flex-wrap gap-4">
          <Input
            placeholder="Search candidates..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-64"
          />
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            className="w-32"
          >
            <Option value="all">All Status</Option>
            <Option value="pending">Pending</Option>
            <Option value="completed">Completed</Option>
          </Select>
          <Select
            value={sortBy}
            onChange={setSortBy}
            className="w-32"
          >
            <Option value="score">By Score</Option>
            <Option value="date">By Date</Option>
          </Select>
        </div>

        <Table
          columns={columns}
          dataSource={filteredCandidates}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="Candidate Details"
        open={showDetails}
        onCancel={() => setShowDetails(false)}
        footer={null}
        width={800}
      >
        {selectedCandidate && (
          <div>
            <div className="mb-6">
              <Title level={4}>
                <Avatar icon={<UserOutlined />} className="mr-2" />
                {selectedCandidate.name}
              </Title>
              <Space>
                <Text type="secondary">Email: {selectedCandidate.email}</Text>
                <Text type="secondary">Phone: {selectedCandidate.phone}</Text>
              </Space>
              <div className="mt-2">
                <Tag color={
                  selectedCandidate.status === 'completed' ? 'green' : 
                  selectedCandidate.status === 'pending' ? 'orange' : 'blue'
                }>
                  {selectedCandidate.status.toUpperCase()}
                </Tag>
                {selectedCandidate.score && (
                  <Tag className={getScoreColor(selectedCandidate.score)}>
                    Score: {selectedCandidate.score}/100
                  </Tag>
                )}
              </div>
            </div>

            {selectedCandidate.summary && (
              <div className="mb-6">
                <Title level={5}>AI Summary</Title>
                <Text>{selectedCandidate.summary}</Text>
              </div>
            )}

            <Divider />

            <Title level={5}>
              <MessageOutlined className="mr-2" />
              Chat History
            </Title>
            
            <div className="max-h-96 overflow-auto">
              <List
                dataSource={selectedCandidate.chatHistory || []}
                renderItem={(message) => (
                  <List.Item>
                    <div className={`w-full ${message.type === 'user' ? 'text-right' : 'text-left'}`}>
                      <div className={`inline-block max-w-xs p-3 rounded-lg ${
                        message.type === 'user' 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        <div>{message.content}</div>
                        {message.score && (
                          <Tag className="mt-1" color={
                            message.score >= 7 ? 'green' : 
                            message.score >= 5 ? 'orange' : 'red'
                          }>
                            {message.score}/10
                          </Tag>
                        )}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </List.Item>
                )}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default InterviewerDashboard