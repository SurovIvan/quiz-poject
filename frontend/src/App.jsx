import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Loader from './components/ui/Loader.jsx'
import { useAuth } from './hooks/useAuth.js'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import CreateQuiz from './pages/CreateQuiz.jsx'
import MyQuizzes from './pages/MyQuizzes.jsx'
import QuizDetail from './pages/QuizDetail.jsx'
import HostRoom from './pages/HostRoom.jsx'
import JoinRoom from './pages/JoinRoom.jsx'
import PlayerRoom from './pages/PlayerRoom.jsx'
import Results from './pages/Results.jsx'
import History from './pages/History.jsx'
import Profile from './pages/Profile.jsx'

function RequireAuth({ children, roles }) {
  const { loading, isAuthenticated, user } = useAuth()

  if (loading) {
    return <Loader />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

function AuthScreen({ children }) {
  return (
    <div className="min-h-screen hero-gradient flex items-center justify-center px-6">
      <div className="w-full max-w-2xl">
        {children}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={(
          <Layout>
            <Home />
          </Layout>
        )}
      />
      <Route
        path="/login"
        element={(
          <AuthScreen>
            <Login />
          </AuthScreen>
        )}
      />
      <Route
        path="/register"
        element={(
          <AuthScreen>
            <Register />
          </AuthScreen>
        )}
      />
      <Route
        path="/dashboard"
        element={(
          <RequireAuth>
            <Layout>
              <Dashboard />
            </Layout>
          </RequireAuth>
        )}
      />
      <Route
        path="/quizzes/create"
        element={(
          <RequireAuth roles={['ORGANIZER']}>
            <Layout>
              <CreateQuiz />
            </Layout>
          </RequireAuth>
        )}
      />
      <Route
        path="/quizzes/my"
        element={(
          <RequireAuth roles={['ORGANIZER']}>
            <Layout>
              <MyQuizzes />
            </Layout>
          </RequireAuth>
        )}
      />
      <Route
        path="/quizzes/:id"
        element={(
          <RequireAuth>
            <Layout>
              <QuizDetail />
            </Layout>
          </RequireAuth>
        )}
      />
      <Route
        path="/join"
        element={(
          <RequireAuth>
            <Layout>
              <JoinRoom />
            </Layout>
          </RequireAuth>
        )}
      />
      <Route
        path="/room/host/:roomCode"
        element={(
          <RequireAuth roles={['ORGANIZER']}>
            <Layout>
              <HostRoom />
            </Layout>
          </RequireAuth>
        )}
      />
      <Route
        path="/room/play/:roomCode"
        element={(
          <RequireAuth>
            <Layout>
              <PlayerRoom />
            </Layout>
          </RequireAuth>
        )}
      />
      <Route
        path="/results/:sessionId"
        element={(
          <RequireAuth>
            <Layout>
              <Results />
            </Layout>
          </RequireAuth>
        )}
      />
      <Route
        path="/history"
        element={(
          <RequireAuth>
            <Layout>
              <History />
            </Layout>
          </RequireAuth>
        )}
      />
      <Route
        path="/profile"
        element={(
          <RequireAuth>
            <Layout>
              <Profile />
            </Layout>
          </RequireAuth>
        )}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
