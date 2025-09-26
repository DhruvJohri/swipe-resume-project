import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Modal, Button } from 'antd'
import ResumeUpload from './ResumeUpload'
import InfoCollection from './InfoCollection'
import ChatInterface from './ChatInterface'
import { startInterview, setPhase, resetInterview, setShowWelcomeBack, setMissingFields } from '../store/interviewSlice'
import { addChatMessage, removeCandidate } from '../store/candidatesSlice'
import { aiService } from '../services/aiService'

const IntervieweeChat = () => {
  const [currentCandidateId, setCurrentCandidateId] = useState(null)
  const dispatch = useDispatch()
  const interview = useSelector(state => state.interview)

  useEffect(() => {
    // On mount, restore candidateId from persisted interview state
    if (interview.currentCandidateId) {
      setCurrentCandidateId(interview.currentCandidateId)
    }
    // Check for unfinished interview on component mount
    if (interview.currentCandidateId && interview.isActive && interview.phase !== 'completed') {
      dispatch(setShowWelcomeBack(true))
    }
    // If there is no active candidate and phase isn't upload, go to upload
    if (!interview.currentCandidateId && interview.phase !== 'upload') {
      dispatch(setMissingFields([]))
      dispatch(setPhase('upload'))
    }
  }, [])

  const handleResumeUpload = (candidateId, extractedData, missingFields) => {
    setCurrentCandidateId(candidateId)
    
    if (missingFields.length === 0) {
      // No missing fields, start interview directly
      startInterviewProcess(candidateId)
    }
    // Otherwise, InfoCollection component will handle the next step
  }

  const handleInfoComplete = () => {
    startInterviewProcess(currentCandidateId)
  }

  const startInterviewProcess = async (candidateId) => {
    try {
      // Generate interview questions
      const questions = await aiService.generateQuestions()
      
      // Start the interview
      dispatch(startInterview({
        candidateId,
        questions
      }))

      // Add first question to chat
      dispatch(addChatMessage({
        candidateId,
        message: {
          type: 'bot',
          content: questions[0].question,
          questionData: questions[0]
        }
      }))

    } catch (error) {
      console.error('Failed to start interview:', error)
    }
  }

  const handleWelcomeBackResume = () => {
    // Ensure local state aligns with persisted candidate id
    if (interview.currentCandidateId) {
      setCurrentCandidateId(interview.currentCandidateId)
    }
    dispatch(setShowWelcomeBack(false))
  }

  const handleWelcomeBackRestart = () => {
    dispatch(resetInterview())
    dispatch(setShowWelcomeBack(false))
    setCurrentCandidateId(null)
  }

  const handleDeleteResume = () => {
    if (!currentCandidateId && !interview.currentCandidateId) return
    const id = currentCandidateId || interview.currentCandidateId
    // Confirm deletion
    Modal.confirm({
      title: 'Delete resume and interview data?',
      content: 'This will permanently remove the current candidate\'s data from this device.',
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        dispatch(removeCandidate(id))
        dispatch(resetInterview())
        setCurrentCandidateId(null)
        dispatch(setPhase('upload'))
      }
    })
  }

  const renderCurrentPhase = () => {
    switch (interview.phase) {
      case 'upload':
        return <ResumeUpload onUploadSuccess={handleResumeUpload} />
        
      case 'info_collection':
        return (
          <InfoCollection 
            candidateId={currentCandidateId}
            onComplete={handleInfoComplete}
          />
        )
        
      case 'interview':
      case 'completed':
        return <ChatInterface candidateId={currentCandidateId} />
        
      default:
        return <ResumeUpload onUploadSuccess={handleResumeUpload} />
    }
  }

  return (
    <div className="h-full p-6">
      <div className="flex justify-end mb-4">
        <Button danger onClick={handleDeleteResume} disabled={!currentCandidateId && !interview.currentCandidateId}>
          Delete This Resume
        </Button>
      </div>
      {renderCurrentPhase()}
      
      <Modal
        title="Welcome Back!"
        open={interview.showWelcomeBack}
        onCancel={handleWelcomeBackRestart}
        footer={[
          <Button key="restart" onClick={handleWelcomeBackRestart}>
            Start New Interview
          </Button>,
          <Button key="resume" type="primary" onClick={handleWelcomeBackResume}>
            Resume Interview
          </Button>
        ]}
      >
        <p>You have an unfinished interview. Would you like to resume where you left off or start a new interview?</p>
      </Modal>
    </div>
  )
}

export default IntervieweeChat