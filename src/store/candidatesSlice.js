import { createSlice } from '@reduxjs/toolkit'

const candidatesSlice = createSlice({
  name: 'candidates',
  initialState: {
    list: [],
    selectedCandidate: null
  },
  reducers: {
    addCandidate: (state, action) => {
      const candidate = {
        id: Date.now().toString(),
        ...action.payload,
        createdAt: new Date().toISOString(),
        status: 'pending',
        score: null,
        summary: null,
        chatHistory: []
      }
      state.list.push(candidate)
    },
    removeCandidate: (state, action) => {
      const id = action.payload
      state.list = state.list.filter(c => c.id !== id)
      if (state.selectedCandidate?.id === id) {
        state.selectedCandidate = null
      }
    },
    updateCandidate: (state, action) => {
      const { id, ...updates } = action.payload
      const candidate = state.list.find(c => c.id === id)
      if (candidate) {
        Object.assign(candidate, updates)
      }
    },
    addChatMessage: (state, action) => {
      const { candidateId, message } = action.payload
      const candidate = state.list.find(c => c.id === candidateId)
      if (candidate) {
        candidate.chatHistory.push({
          id: Date.now(),
          ...message,
          timestamp: new Date().toISOString()
        })
      }
    },
    setSelectedCandidate: (state, action) => {
      state.selectedCandidate = action.payload
    },
    completeInterview: (state, action) => {
      const { candidateId, score, summary } = action.payload
      const candidate = state.list.find(c => c.id === candidateId)
      if (candidate) {
        candidate.status = 'completed'
        candidate.score = score
        candidate.summary = summary
        candidate.completedAt = new Date().toISOString()
      }
    }
  }
})

export const { 
  addCandidate, 
  updateCandidate, 
  addChatMessage, 
  setSelectedCandidate,
  completeInterview,
  removeCandidate 
} = candidatesSlice.actions

export default candidatesSlice.reducer