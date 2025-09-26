import { createSlice } from '@reduxjs/toolkit'

const interviewSlice = createSlice({
  name: 'interview',
  initialState: {
    currentCandidateId: null,
    currentQuestionIndex: 0,
    isActive: false,
    isPaused: false,
    timeRemaining: 0,
    questions: [],
    answers: [],
    missingFields: [],
    phase: 'upload', // upload, info_collection, interview, completed
    showWelcomeBack: false
  },
  reducers: {
    startInterview: (state, action) => {
      state.currentCandidateId = action.payload.candidateId
      state.questions = action.payload.questions
      state.isActive = true
      state.isPaused = false
      state.phase = 'interview'
      state.currentQuestionIndex = 0
      state.timeRemaining = action.payload.questions[0]?.timeLimit || 20
      state.answers = []
    },
    pauseInterview: (state) => {
      state.isPaused = true
    },
    resumeInterview: (state) => {
      state.isPaused = false
    },
    setTimeRemaining: (state, action) => {
      state.timeRemaining = action.payload
    },
    submitAnswer: (state, action) => {
      state.answers[state.currentQuestionIndex] = action.payload
      if (state.currentQuestionIndex < state.questions.length - 1) {
        state.currentQuestionIndex += 1
        state.timeRemaining = state.questions[state.currentQuestionIndex].timeLimit
      } else {
        state.isActive = false
        state.phase = 'completed'
      }
    },
    setMissingFields: (state, action) => {
      state.missingFields = action.payload
    },
    setPhase: (state, action) => {
      state.phase = action.payload
    },
    resetInterview: (state) => {
      state.currentCandidateId = null
      state.currentQuestionIndex = 0
      state.isActive = false
      state.isPaused = false
      state.timeRemaining = 0
      state.questions = []
      state.answers = []
      state.missingFields = []
      state.phase = 'upload'
    },
    setShowWelcomeBack: (state, action) => {
      state.showWelcomeBack = action.payload
    }
  }
})

export const {
  startInterview,
  pauseInterview,
  resumeInterview,
  setTimeRemaining,
  submitAnswer,
  setMissingFields,
  setPhase,
  resetInterview,
  setShowWelcomeBack
} = interviewSlice.actions

export default interviewSlice.reducer