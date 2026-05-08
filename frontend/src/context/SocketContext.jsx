import { createContext, useEffect, useMemo, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from '../hooks/useAuth.js'

export const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const { token, user } = useAuth()
  const socketRef = useRef(null)
  const userIdRef = useRef(null)
  const reactionTimerRef = useRef(null)
  const [connected, setConnected] = useState(false)
  const [question, setQuestion] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [events, setEvents] = useState([])
  const [sessionEnded, setSessionEnded] = useState(false)
  const [roomStatus, setRoomStatus] = useState(null)
  const [lastReaction, setLastReaction] = useState(null)

  useEffect(() => {
    userIdRef.current = user?.id || null
  }, [user?.id])

  const pushEmojiEvent = (payload) => {
    if (reactionTimerRef.current) {
      clearTimeout(reactionTimerRef.current)
    }
    setLastReaction(payload || null)
    reactionTimerRef.current = setTimeout(() => {
      setLastReaction(null)
      reactionTimerRef.current = null
    }, 5000)
    setEvents((prev) => [{ type: 'emoji', payload }, ...prev].slice(0, 30))
  }

  useEffect(() => {
    if (!token) {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
      setConnected(false)
      return
    }

    const socket = io('http://localhost:5000/quiz', {
      auth: { token },
    })

    socketRef.current = socket

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('session-runner-started', () => {
      setRoomStatus('ACTIVE')
    })
    socket.on('question-start', (data) => {
      setQuestion(data?.question || null)
      setSessionEnded(false)
      setRoomStatus('ACTIVE')
    })
    socket.on('question-end', () => {
      setQuestion(null)
    })
    socket.on('leaderboard', (data) => setLeaderboard(data?.leaderboard || []))
    socket.on('emoji-rain', (data) => {
      if (data?.senderId && userIdRef.current && data.senderId === userIdRef.current) return
      pushEmojiEvent(data)
    })
    socket.on('participant-joined', (data) => {
      setEvents((prev) => [{ type: 'joined', payload: data }, ...prev].slice(0, 30))
    })
    socket.on('participant-left', (data) => {
      setEvents((prev) => [{ type: 'left', payload: data }, ...prev].slice(0, 30))
    })
    socket.on('session-ended', (data) => {
      setSessionEnded(true)
      setLeaderboard(data?.leaderboard || [])
      setRoomStatus('FINISHED')
    })

    return () => {
      if (reactionTimerRef.current) {
        clearTimeout(reactionTimerRef.current)
        reactionTimerRef.current = null
      }
      socket.disconnect()
    }
  }, [token])

  const joinRoom = (roomCode) => {
    if (socketRef.current && roomCode) {
      socketRef.current.emit('join-room', { roomCode })
    }
  }

  const leaveRoom = (roomCode) => {
    if (socketRef.current && roomCode) {
      socketRef.current.emit('leave-room', { roomCode })
    }
  }

  const submitAnswer = (questionId, answerOptionId) => {
    if (socketRef.current) {
      socketRef.current.emit('submit-answer', { questionId, answerOptionId })
    }
  }

  const sendEmoji = (emojiType) => {
    if (emojiType) {
      pushEmojiEvent({ emojiType, senderId: userIdRef.current, optimistic: true })
    }
    if (socketRef.current?.connected) {
      socketRef.current.emit('send-emoji', { emojiType })
    }
  }

  const value = useMemo(() => ({
    socket: socketRef.current,
    connected,
    question,
    leaderboard,
    events,
    sessionEnded,
    roomStatus,
    lastReaction,
    joinRoom,
    leaveRoom,
    submitAnswer,
    sendEmoji,
  }), [connected, question, leaderboard, events, sessionEnded, roomStatus, lastReaction])

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  )
}
