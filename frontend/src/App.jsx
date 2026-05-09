import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import Navbar from './components/layout/Navbar'
import ProtectedRoute from './components/auth/ProtectedRoute'

import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import QuizListPage from './pages/QuizListPage'
import QuizDetailPage from './pages/QuizDetailPage'
import QuizPlayPage from './pages/QuizPlayPage'
import ResultPage from './pages/ResultPage'
import LeaderboardPage from './pages/LeaderboardPage'
import ProfilePage from './pages/ProfilePage'
import CreateQuizPage from './pages/CreateQuizPage'
import AttemptsPage from './pages/AttemptsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--surface)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: 14,
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />

      <Routes>
        {/* Public - full-page (no navbar) */}
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* All other routes share the Navbar layout */}
        <Route path="/*" element={
          <>
            <Navbar />
            <Routes>
              <Route path="/"            element={<HomePage />} />
              <Route path="/quizzes"     element={<QuizListPage />} />
              <Route path="/quiz/:id"    element={
                <ProtectedRoute><QuizDetailPage /></ProtectedRoute>
              } />
              <Route path="/quiz/:id/play" element={
                <ProtectedRoute><QuizPlayPage /></ProtectedRoute>
              } />
              <Route path="/result/:id"  element={
                <ProtectedRoute><ResultPage /></ProtectedRoute>
              } />
              <Route path="/dashboard"   element={
                <ProtectedRoute><DashboardPage /></ProtectedRoute>
              } />
              <Route path="/leaderboard" element={
                <ProtectedRoute><LeaderboardPage /></ProtectedRoute>
              } />
              <Route path="/profile"     element={
                <ProtectedRoute><ProfilePage /></ProtectedRoute>
              } />
              <Route path="/attempts"    element={
                <ProtectedRoute><AttemptsPage /></ProtectedRoute>
              } />
              <Route path="/create-quiz" element={
                <ProtectedRoute instructorOnly><CreateQuizPage /></ProtectedRoute>
              } />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </>
        } />
      </Routes>
    </BrowserRouter>
  )
}
