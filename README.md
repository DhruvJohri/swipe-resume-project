# AI-Powered Interview Assistant

A comprehensive React application that provides an intelligent interview platform with automated resume parsing, timed assessments, and real-time candidate evaluation.

## 🚀 Features

### Core Functionality
- **Dual Interface**: Synchronized Interviewee chat and Interviewer dashboard
- **Resume Processing**: PDF/DOCX upload with automatic field extraction (Name, Email, Phone)
- **Smart Data Collection**: Chatbot collects missing information before interview starts
- **Timed Interview Flow**: 6 progressive questions (2 Easy/20s, 2 Medium/60s, 2 Hard/120s)
- **AI-Powered Assessment**: Intelligent question generation and answer scoring
- **Persistent State**: Local storage with session restoration and "Welcome Back" modal

### Interview Experience
- **Progressive Difficulty**: Easy → Medium → Hard question flow
- **Visual Timers**: Real-time countdown with color-coded progress indicators
- **Auto-submission**: Automatic answer submission when time expires
- **Chat Interface**: Modern message bubbles with typing indicators
- **Real-time Scoring**: Immediate feedback with AI-generated scores

### Dashboard Features
- **Candidate Management**: Comprehensive list with search and sort functionality
- **Detailed Views**: Complete chat history, scores, and AI-generated summaries
- **Analytics**: Score distribution, completion rates, and performance metrics
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices

## 🛠️ Technology Stack

- **Frontend**: React 18 with functional components
- **State Management**: Redux Toolkit + Redux Persist
- **UI Framework**: Ant Design
- **File Processing**: PDF parsing with mammoth.js for DOCX
- **Persistence**: localStorage with automatic restoration
- **Build Tool**: Vite
- **Styling**: CSS with Ant Design theme customization

## 📋 Prerequisites

- Node.js 16+ 
- npm or yarn package manager

## ⚡ Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-interview-assistant
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to `http://localhost:5173`

## 🏗️ Project Structure

```
src/
├── components/
│   ├── ResumeUpload.jsx      # File upload and parsing
│   ├── InfoCollection.jsx    # Missing field collection
│   ├── ChatInterface.jsx     # Interview chat UI
│   ├── IntervieweeChat.jsx   # Main interview flow
│   └── InterviewerDashboard.jsx # Admin dashboard
├── store/
│   ├── store.js              # Redux store configuration
│   ├── candidatesSlice.js    # Candidate state management
│   └── interviewSlice.js     # Interview state management
├── services/
│   ├── aiService.js          # AI question generation & scoring
│   └── resumeParser.js       # Resume text extraction
└── App.jsx                   # Main application component
```

## 🎯 Usage Guide

### For Candidates (Interviewee Tab)
1. **Upload Resume**: Drag and drop PDF/DOCX file
2. **Complete Profile**: Fill any missing information requested by chatbot
3. **Take Interview**: Answer 6 timed questions progressively
4. **View Results**: Receive AI-generated score and feedback

### For Interviewers (Dashboard Tab)
1. **View Candidates**: Browse all interview submissions
2. **Filter & Search**: Find specific candidates by name, status, or score
3. **Review Details**: Access complete chat history and AI summaries
4. **Track Progress**: Monitor completion rates and average scores

## 🔧 Configuration

### AI Service Customization
Modify `src/services/aiService.js` to:
- Add custom question sets
- Adjust scoring algorithms
- Integrate with external AI APIs

### UI Theming
Update Ant Design theme in `src/App.jsx`:
```javascript
<ConfigProvider
  theme={{
    token: {
      colorPrimary: '#your-color',
      borderRadius: 6,
    }
  }}
>
```

## 📊 Data Persistence

The application automatically saves:
- ✅ Candidate profiles and scores
- ✅ Complete chat histories
- ✅ Interview progress and timers
- ✅ Session state for recovery

Data persists across browser sessions with automatic restoration on page reload.

## 🎨 Key Features Showcase

- **Smart Resume Parsing**: Extracts key fields with intelligent text processing
- **Progressive Difficulty**: Questions increase in complexity and time allocation
- **Real-time Timers**: Visual countdown with automatic submission
- **Comprehensive Dashboard**: Full candidate lifecycle management
- **Responsive Design**: Works seamlessly on all device sizes
- **Session Recovery**: Never lose progress with persistent state management

## 🚀 Deployment

### Build for production
```bash
npm run build
```

### Deploy to Vercel
1. Install Vercel CLI (optional)
   ```bash
   npm i -g vercel
   ```
2. Add environment variables in Vercel Dashboard (Project Settings → Environment Variables):
   - `VITE_GEMINI_API_KEY` = your Google Generative AI key (optional; app works offline without it)
3. Deploy from CLI or Dashboard:
   ```bash
   vercel --prod
   ```
   or connect the GitHub repo to Vercel and let it auto-build. This repo includes `vercel.json` configured for Vite output (`dist`).

### Other hosting services
The built files in `dist/` can be deployed to any static hosting service:
- Netlify
- GitHub Pages
- AWS S3

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is built as part of the Swipe Internship Assignment. All rights reserved.

---

**Built with ❤️ using React, Redux, and Ant Design**