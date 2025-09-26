import React, { useState, useRef, useEffect } from 'react';
import { Card, Input, Button, Avatar, Progress, Tag, Typography, App, Space } from 'antd';
import { SendOutlined, UserOutlined, RobotOutlined, ClockCircleOutlined, PauseOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { addChatMessage, updateCandidate } from '../store/candidatesSlice';
import { submitAnswer, setTimeRemaining, setPhase, pauseInterview, resumeInterview } from '../store/interviewSlice';
import { aiService } from '../services/aiService';

const { TextArea } = Input;
const { Text, Title } = Typography;

const ChatInterface = ({ candidateId }) => {
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const timerRef = useRef(null);
  const { message } = App.useApp();
  const dispatch = useDispatch();
  const interview = useSelector(state => state.interview);
  const candidate = useSelector(state => state.candidates.list.find(c => c.id === candidateId));

  const currentQuestion = interview.questions[interview.currentQuestionIndex]
  const isLastQuestion = interview.currentQuestionIndex === interview.questions.length - 1

  useEffect(() => {
    scrollToBottom()
  }, [candidate?.chatHistory])

  useEffect(() => {
    if (interview.isActive && !interview.isPaused && interview.timeRemaining > 0) {
      clearInterval(timerRef.current)
      timerRef.current = setInterval(() => {
        // use functional update to avoid stale closure
        dispatch(setTimeRemaining(Math.max(0, interview.timeRemaining - 1)))
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }

    if (interview.timeRemaining === 0 && interview.isActive) {
      handleAutoSubmit()
    }

    return () => clearInterval(timerRef.current)
  }, [interview.timeRemaining, interview.isActive, interview.isPaused])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleAutoSubmit = async () => {
    if (currentAnswer.trim() || interview.timeRemaining === 0) {
      const answer = currentAnswer.trim() || '(No answer provided - time expired)'
      await submitCurrentAnswer(answer)
    }
  }

  const submitCurrentAnswer = async (answer) => {
    setIsTyping(true)
    
    // Add user's answer to chat
    dispatch(addChatMessage({
      candidateId,
      message: {
        type: 'user',
        content: answer,
        questionId: currentQuestion.id
      }
    }))

    try {
      // Score the answer
      const score = await aiService.scoreAnswer(currentQuestion, answer)
      
      // Add AI response
      dispatch(addChatMessage({
        candidateId,
        message: {
          type: 'bot',
          content: `Thank you for your answer. Score: ${score}/10`,
          isScore: true,
          score
        }
      }))

      // Submit answer to store
      dispatch(submitAnswer({
        questionId: currentQuestion.id,
        answer,
        score,
        difficulty: currentQuestion.difficulty
      }))

      // If last question, complete interview
      if (isLastQuestion) {
        setTimeout(() => completeInterview(), 1500)
      } else {
        // Show next question
        setTimeout(() => {
          const nextQuestion = interview.questions[interview.currentQuestionIndex + 1]
          dispatch(addChatMessage({
            candidateId,
            message: {
              type: 'bot',
              content: nextQuestion.question,
              questionData: nextQuestion
            }
          }))
        }, 2000)
      }

      setCurrentAnswer('')
    } catch (error) {
      message.error('Failed to process answer')
    } finally {
      setIsTyping(false)
    }
  }

  const completeInterview = async () => {
    try {
      setIsTyping(true)
      const summary = await aiService.generateSummary(interview.questions, interview.answers)
      
      dispatch(addChatMessage({
        candidateId,
        message: {
          type: 'bot',
          content: `Interview completed! Your overall score is ${summary.overallScore}/100. ${summary.summary}`,
          isFinal: true
        }
      }))

      // Update candidate with final results
      dispatch(updateCandidate({
        id: candidateId,
        status: 'completed',
        score: summary.overallScore,
        summary: summary.summary,
        completedAt: new Date().toISOString()
      }))

      dispatch(setPhase('completed'))
    } catch (error) {
      message.error('Failed to complete interview')
    } finally {
      setIsTyping(false)
    }
  }

  const handleSendAnswer = () => {
    if (currentAnswer.trim()) {
      submitCurrentAnswer(currentAnswer.trim())
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getTimerColor = () => {
    const percentage = (interview.timeRemaining / (currentQuestion?.timeLimit || 1)) * 100
    if (percentage > 50) return '#52c41a'
    if (percentage > 20) return '#faad14'
    return '#ff4d4f'
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <Card size="small" className="mb-4">
        <div className="flex justify-between items-center">
          <div>
            <Title level={5} className="mb-0">Interview in Progress</Title>
            <Text type="secondary">
              Question {interview.currentQuestionIndex + 1} of {interview.questions.length}
            </Text>
          </div>
          {interview.isActive && (
            <div className="text-right">
              <div className="flex items-center gap-2 mb-2">
                <ClockCircleOutlined />
                <Text strong style={{ color: getTimerColor() }}>
                  {formatTime(interview.timeRemaining)}
                </Text>
              </div>
              <Progress
                percent={(interview.timeRemaining / (currentQuestion?.timeLimit || 1)) * 100}
                showInfo={false}
                strokeColor={getTimerColor()}
                size="small"
              />
              <div className="mt-2">
                <Space>
                  {!interview.isPaused ? (
                    <Button size="small" icon={<PauseOutlined />} onClick={() => dispatch(pauseInterview())}>Pause</Button>
                  ) : (
                    <Button size="small" type="primary" icon={<PlayCircleOutlined />} onClick={() => dispatch(resumeInterview())}>Resume</Button>
                  )}
                </Space>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Chat Messages */}
      <Card className="flex-1 overflow-auto mb-4" bodyStyle={{ height: '400px', overflow: 'auto' }}>
        <div className="space-y-4">
          {candidate?.chatHistory.map((msg) => (
            <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex items-start gap-2 max-w-xs ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                <Avatar 
                  icon={msg.type === 'user' ? <UserOutlined /> : <RobotOutlined />}
                  className={msg.type === 'user' ? 'bg-blue-500' : 'bg-green-500'}
                />
                <div className={`p-3 rounded-lg ${
                  msg.type === 'user' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  <div>{msg.content}</div>
                  {msg.questionData && (
                    <div className="mt-2">
                      <Tag color={
                        msg.questionData.difficulty === 'easy' ? 'green' :
                        msg.questionData.difficulty === 'medium' ? 'orange' : 'red'
                      }>
                        {msg.questionData.difficulty.toUpperCase()}
                      </Tag>
                      <Tag color="blue">{msg.questionData.timeLimit}s</Tag>
                    </div>
                  )}
                  {msg.isScore && (
                    <div className="mt-2">
                      <Tag color={msg.score >= 7 ? 'green' : msg.score >= 5 ? 'orange' : 'red'}>
                        Score: {msg.score}/10
                      </Tag>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2">
                <Avatar icon={<RobotOutlined />} className="bg-green-500" />
                <div className="bg-gray-100 p-3 rounded-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </Card>

      {/* Answer Input */}
      {interview.isActive && interview.phase !== 'completed' && (
        <Card size="small">
          <div className="flex gap-2">
            <TextArea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              placeholder="Type your answer here..."
              autoSize={{ minRows: 2, maxRows: 4 }}
              onPressEnter={(e) => {
                if (e.shiftKey) return
                e.preventDefault()
                handleSendAnswer()
              }}
            />
            <Button 
              type="primary" 
              icon={<SendOutlined />}
              onClick={handleSendAnswer}
              disabled={!currentAnswer.trim()}
              size="large"
            >
              Send
            </Button>
          </div>
          <div className="mt-2 text-xs text-gray-500">
            Press Enter to send, Shift+Enter for new line
          </div>
        </Card>
      )}
    </div>
  )
}

export default ChatInterface