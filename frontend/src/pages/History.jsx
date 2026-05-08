import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Loader from '../components/ui/Loader.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { getHistory, getOrganizerHistory } from '../api/users.js'

export default function History() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = user?.role === 'ORGANIZER' ? await getOrganizerHistory() : await getHistory()
        setItems(res?.data || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  if (loading) return <Loader />

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-2xl font-semibold">История игр</h2>
        <p className="text-sm text-muted mt-2">
          Здесь собраны завершённые сессии и результаты по ним.
        </p>
      </Card>
      <Card>
        {items.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-muted">
            Пока нет истории. Первые результаты появятся после завершения квиза.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <div>
                  <div className="font-medium">
                    {item.quiz?.title || `Сессия #${item.sessionId || item.id}`}
                  </div>
                  <div className="mt-1 text-xs text-muted">
                    Сессия #{item.sessionId || item.id} · {item.completedAt ? new Date(item.completedAt).toLocaleString('ru-RU') : item.createdAt || '—'}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-primary font-semibold">{item.totalScore || item.score || 0}</div>
                    <div className="text-xs text-muted">{item.correctAnswers != null ? `${item.correctAnswers}/${item.totalQuestions}` : '—'}</div>
                  </div>
                  {item.sessionId && (
                    <Link to={`/results/${item.sessionId}`} className="text-sm text-primary hover:text-white">
                      Подробнее
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
