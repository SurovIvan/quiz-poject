import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Leaderboard from '../components/ui/Leaderboard.jsx'
import Timer from '../components/ui/Timer.jsx'
import { getRoomByCode } from '../api/rooms.js'
import { startSession } from '../api/sessions.js'
import { useSocket } from '../hooks/useSocket.js'
import toast from 'react-hot-toast'

export default function HostRoom() {
  const { roomCode } = useParams()
  const [room, setRoom] = useState(null)
  const [participants, setParticipants] = useState([])
  const { joinRoom, question, leaderboard, events, sendEmoji, sessionEnded, roomStatus, lastReaction } = useSocket()

  const creator = room?.quiz?.creator || null
  const creatorId = creator?.id || room?.quiz?.creatorId || null
  const creatorReaction = creatorId && lastReaction?.senderId === creatorId ? lastReaction?.emojiType : null
  const visibleParticipants = participants.filter((participant) => participant.userId !== creatorId)

  useEffect(() => {
    // joinRoom is stable; depend only on roomCode to avoid re-joining on socket events
    joinRoom(roomCode)
  }, [roomCode])

  useEffect(() => {
    const loadRoom = async () => {
      try {
        const res = await getRoomByCode(roomCode)
        setRoom(res?.data || null)
        setParticipants(res?.data?.participants || [])
      } catch (err) {
        toast.error('Не удалось загрузить комнату')
      }
    }
    loadRoom()
  }, [roomCode])

  useEffect(() => {
    const latestEvent = events[0]
    if (!latestEvent) return
    if (latestEvent.payload?.roomCode && latestEvent.payload.roomCode !== roomCode) return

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

  const handleStart = async () => {
    if (!room?.id) return
    try {
      await startSession(room.id)
      toast.success('Сессия запущена')
    } catch (err) {
      toast.error('Ошибка запуска сессии')
    }
  }

  const timeLimit = room?.quiz?.timeLimitPerQuestion || 20
  const liveStatus = roomStatus || room?.status

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Комната организатора</h2>
            <p className="text-muted">Код комнаты: {roomCode}</p>
            <p className="text-xs text-white/50 mt-1">
              {liveStatus ? `Статус: ${liveStatus}` : 'Комната загружается...'}
            </p>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleStart} disabled={!room?.id}>
              {room?.id ? 'Запустить квиз' : 'Загрузка...'}
            </Button>
            <Button variant="ghost" onClick={() => sendEmoji('🔥')}>🔥</Button>
            <Button variant="ghost" onClick={() => sendEmoji('😂')}>😂</Button>
            <Button variant="ghost" onClick={() => sendEmoji('💯')}>💯</Button>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {creator && (
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-sm text-amber-100">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-xs">★</span>
              <span>{creator.username}</span>
              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-semibold text-black">Создатель квиза</span>
              {creatorReaction && (
                <span className="rounded-full bg-success px-2 py-0.5 text-xs font-semibold text-white">
                  {creatorReaction}
                </span>
              )}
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
            <h3 className="section-title">Текущий вопрос</h3>
            {question ? <Timer key={question.id} seconds={timeLimit} /> : null}
          </div>
          <div className="mt-4">
            {sessionEnded ? (
              <div className="text-success font-medium">Квиз завершён. Можно открыть результаты.</div>
            ) : question ? (
              <div>
                <div className="text-lg font-semibold">{question.text}</div>
                <ul className="mt-3 space-y-2">
                  {question.answerOptions?.map((opt) => (
                    <li key={opt.id} className="rounded-xl bg-white/5 px-4 py-2">
                      {opt.text}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="text-muted">Ожидание запуска квиза или следующего вопроса...</div>
            )}
          </div>
        </Card>

        <Card>
          <h3 className="section-title mb-4">Лидерборд</h3>
          <Leaderboard items={leaderboard} />
        </Card>
      </div>
    </div>
  )
}
