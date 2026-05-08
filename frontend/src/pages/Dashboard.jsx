import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Loader from '../components/ui/Loader.jsx'
import Button from '../components/ui/Button.jsx'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth.js'
import { getStats, getHistory } from '../api/users.js'
import { getMyQuizzes } from '../api/quizzes.js'
import { createRoom } from '../api/rooms.js'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [roomCodes, setRoomCodes] = useState({})

  useEffect(() => {
    const load = async () => {
      try {
        const statsRes = await getStats()
        if (statsRes?.success) setStats(statsRes.data)
        if (user?.role === 'ORGANIZER') {
          const quizRes = await getMyQuizzes()
          setItems(quizRes?.data || [])
        } else {
          const historyRes = await getHistory()
          setItems(historyRes?.data || [])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  const ensureRoom = async (quizId) => {
    try {
      const res = await createRoom({ quizId })
      const roomCode = res?.data?.roomCode
      if (roomCode) {
        setRoomCodes((prev) => ({ ...prev, [quizId]: roomCode }))
        toast.success(`Комната создана: ${roomCode}`)
      }
    } catch (err) {
      toast.error('Не удалось создать комнату')
    }
  }

  if (loading) return <Loader />

  return (
    <div className="space-y-8">
      <Card>
        <h2 className="text-2xl font-semibold">Привет, {user?.username || 'гость'}!</h2>
        <p className="text-muted mt-2">Ваш личный кабинет и ключевые показатели.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {user?.role === 'ORGANIZER' ? (
            <>
              <Card className="bg-white/5">
                <div className="text-sm text-muted">Создано квизов</div>
                <div className="text-2xl font-semibold">{stats?.quizzesCount || 0}</div>
              </Card>
              <Card className="bg-white/5">
                <div className="text-sm text-muted">Запущено сессий</div>
                <div className="text-2xl font-semibold">{stats?.sessionsCount || 0}</div>
              </Card>
              <Card className="bg-white/5">
                <div className="text-sm text-muted">Завершено сессий</div>
                <div className="text-2xl font-semibold">{stats?.finishedSessions || 0}</div>
              </Card>
              <Card className="bg-white/5">
                <div className="text-sm text-muted">Уникальных игроков</div>
                <div className="text-2xl font-semibold">{stats?.uniquePlayers || 0}</div>
              </Card>
            </>
          ) : (
            <>
              <Card className="bg-white/5">
                <div className="text-sm text-muted">Квизов сыграно</div>
                <div className="text-2xl font-semibold">{stats?.quizzesCount || 0}</div>
              </Card>
              <Card className="bg-white/5">
                <div className="text-sm text-muted">Игр проведено</div>
                <div className="text-2xl font-semibold">{stats?.sessionsCount || 0}</div>
              </Card>
              <Card className="bg-white/5">
                <div className="text-sm text-muted">Побед</div>
                <div className="text-2xl font-semibold">{stats?.winsCount || 0}</div>
              </Card>
              <Card className="bg-white/5">
                <div className="text-sm text-muted">Рейтинг</div>
                <div className="text-2xl font-semibold">{stats?.rating || 0}</div>
              </Card>
            </>
          )}
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold mb-4">
          {user?.role === 'ORGANIZER' ? 'Последние квизы' : 'Последние игры'}
        </h3>
        <div className="space-y-3">
          {items.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-muted">
              {user?.role === 'ORGANIZER'
                ? 'У вас пока нет квизов. Создайте первый и запустите комнату.'
                : 'У вас пока нет сыгранных игр. Присоединитесь к комнате, чтобы начать.'}
            </div>
          )}
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div>
                <div className="font-medium">{item.title || item.quiz?.title || `Сессия #${item.id}`}</div>
                <div className="mt-1 text-xs text-muted">{item.createdAt || item.startedAt || item.completedAt || '—'}</div>
                {user?.role === 'ORGANIZER' && (
                  <div className="mt-1 text-xs text-white/70">
                    Код комнаты: {roomCodes[item.id] || item.rooms?.[0]?.roomCode || 'нет'} · Запусков: {item._count?.quizResults || item.rooms?.[0]?.quizResults?.length || 0}
                  </div>
                )}
                {user?.role !== 'ORGANIZER' && (
                  <div className="mt-1 text-xs text-white/70">
                    Сессия #{item.sessionId || item.id} · {item.correctAnswers != null ? `${item.correctAnswers}/${item.totalQuestions} верно` : 'Результат готов'}
                  </div>
                )}
              </div>
              {user?.role === 'ORGANIZER' ? (
                item.rooms?.[0]?.roomCode || roomCodes[item.id] ? (
                  <Link
                    to={`/room/host/${roomCodes[item.id] || item.rooms?.[0]?.roomCode}`}
                    className="text-sm text-primary hover:text-white"
                  >
                    Открыть комнату
                  </Link>
                ) : (
                  <Button variant="ghost" onClick={() => ensureRoom(item.id)}>Создать комнату</Button>
                )
              ) : (
                <Link
                  to={item.sessionId ? `/results/${item.sessionId}` : '/history'}
                  className="text-sm text-primary hover:text-white"
                >
                  Подробнее
                </Link>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
