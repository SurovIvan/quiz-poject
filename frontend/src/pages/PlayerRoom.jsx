import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Timer from '../components/ui/Timer.jsx'
import Leaderboard from '../components/ui/Leaderboard.jsx'
import { emojiList } from '../utils/emojiList.js'
import { useSocket } from '../hooks/useSocket.js'
import { getRoomByCode } from '../api/rooms.js'
import { leaveSession } from '../api/sessions.js'
import toast from 'react-hot-toast'

export default function PlayerRoom() {
  const { roomCode } = useParams()
  const navigate = useNavigate()
  const { joinRoom, leaveRoom, submitAnswer, sendEmoji, question, leaderboard, events, sessionEnded, roomStatus, lastReaction } = useSocket()
  const [room, setRoom] = useState(null)
  const [participants, setParticipants] = useState([])
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const leavingRef = useRef(false)
  const roomIdRef = useRef(null)
  const statusRef = useRef(null)

  const creator = room?.quiz?.creator || null
  const creatorId = creator?.id || room?.quiz?.creatorId || null
  const visibleParticipants = participants.filter((participant) => participant.userId !== creatorId)

  useEffect(() => {
    joinRoom(roomCode)
  }, [roomCode, joinRoom])

  useEffect(() => {
    const loadRoom = async () => {
      try {
        const res = await getRoomByCode(roomCode)
        setRoom(res?.data || null)
        setParticipants(res?.data?.participants || [])
      } catch (err) {
        toast.error('Комната не найдена')
      }
    }
    loadRoom()
  }, [roomCode])

  useEffect(() => {
    setSelected(null)
    setAnswered(false)
  }, [question?.id])

  useEffect(() => {
    const latestEvent = events[0]
    if (!latestEvent) return

    if (latestEvent.type === 'joined' && latestEvent.payload?.user?.userId) {
      const userId = latestEvent.payload.user.userId
      setParticipants((prev) => {
        if (prev.some((participant) => participant.userId === userId)) {
          return prev
        }
        return [
          ...prev,
          {
            id: userId,
            userId,
            user: {
              id: userId,
              username: latestEvent.payload.user.email?.split('@')[0] || `Пользователь #${userId}`,
            },
          },
        ]
      })
    }

    if (latestEvent.type === 'left' && latestEvent.payload?.user?.userId) {
      const userId = latestEvent.payload.user.userId
      setParticipants((prev) => prev.filter((participant) => participant.userId !== userId))
    }
  }, [events])

  const leaveLobby = ({ redirect = false } = {}) => {
    if (leavingRef.current) return
    leavingRef.current = true
    if (roomIdRef.current) {
      leaveSession(roomIdRef.current).catch(() => {})
    }
    leaveRoom(roomCode)
    if (redirect) {
      toast('Вы вышли из комнаты')
      navigate('/join')
    }
  }

  useEffect(() => {
    roomIdRef.current = room?.id || null
    statusRef.current = roomStatus || room?.status || null
  }, [room?.id, room?.status, roomStatus])

  useEffect(() => {
    leavingRef.current = false
  }, [roomCode])

  useEffect(() => {
    return () => {
      const status = statusRef.current
      if (status === 'ACTIVE') return
      leaveLobby({ redirect: false })
    }
  }, [])

  const handleAnswer = (optionId) => {
    if (!question?.id || answered) return
    setSelected(optionId)
    setAnswered(true)
    submitAnswer(question.id, optionId)
  }

  const timeLimit = room?.quiz?.timeLimitPerQuestion || 20
  const liveStatus = roomStatus || room?.status
  const canLeaveLobby = !question && !sessionEnded && liveStatus !== 'ACTIVE'

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Комната участника</h2>
            <p className="text-muted">Код комнаты: {roomCode}</p>
          </div>
          <div className="flex gap-3">
            {canLeaveLobby && (
              <Button variant="ghost" onClick={() => leaveLobby({ redirect: true })}>Выйти из комнаты</Button>
            )}
            {emojiList.map((emoji) => (
              <Button key={emoji} variant="ghost" onClick={() => sendEmoji(emoji)}>{emoji}</Button>
            ))}
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {creator && (
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-sm text-amber-100">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-xs">★</span>
              <span>{creator.username}</span>
              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-semibold text-black">Создатель квиза</span>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
          {visibleParticipants.map((participant) => {
            const reaction = lastReaction?.senderId === participant.userId ? lastReaction?.emojiType : null
            return (
              <div key={participant.userId} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-white/80">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-xs">👤</span>
                <span>{participant.user?.username || `Пользователь #${participant.userId}`}</span>
                {reaction && (
                  <span className="rounded-full bg-success px-2 py-0.5 text-xs font-semibold text-white">
                    {reaction}
                  </span>
                )}
              </div>
            )
          })}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h3 className="section-title">Вопрос</h3>
            {question ? <Timer key={question.id} seconds={timeLimit} /> : null}
          </div>
          <div className="mt-4">
            {sessionEnded ? (
              <div className="text-success font-medium">Квиз завершён. Результаты доступны в истории.</div>
            ) : question ? (
              <div className="space-y-3">
                <div className="text-lg font-semibold">{question.text}</div>
                <div className="grid gap-3">
                  {question.answerOptions?.map((opt) => (
                    <Button
                      key={opt.id}
                      variant={selected === opt.id ? 'primary' : 'ghost'}
                      disabled={answered && selected !== opt.id}
                      onClick={() => handleAnswer(opt.id)}
                    >
                      {opt.text}
                    </Button>
                  ))}
                  {answered && (
                    <div className="text-xs text-white/50">Ответ отправлен. Дождитесь следующего вопроса.</div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-muted">Ожидаем запуска или следующего вопроса...</div>
            )}
          </div>
        </Card>

        <Card>
          <h3 className="section-title mb-4">Лидерборд</h3>
          <Leaderboard items={leaderboard} />
          {room && (
            <div className="mt-4 text-sm text-muted">Статус комнаты: {liveStatus}</div>
          )}
        </Card>
      </div>
    </div>
  )
}
