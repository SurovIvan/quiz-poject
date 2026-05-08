import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Loader from '../components/ui/Loader.jsx'
import { getResults } from '../api/sessions.js'

export default function Results() {
  const { sessionId } = useParams()
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)

  const summary = useMemo(() => {
    if (!results.length) return { participants: 0, topScore: 0, averageScore: 0 }
    const totalScore = results.reduce((sum, item) => sum + (item.totalScore || 0), 0)
    return {
      participants: results.length,
      topScore: results[0]?.totalScore || 0,
      averageScore: Math.round(totalScore / results.length),
    }
  }, [results])

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getResults(sessionId)
        setResults(res?.data || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [sessionId])

  if (loading) return <Loader />

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Итоговые результаты</h2>
            <p className="text-sm text-muted mt-2">Сессия #{sessionId}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-white/70">
            <span className="badge">Участников: {summary.participants}</span>
            <span className="badge">Лидер: {summary.topScore}</span>
            <span className="badge">Средний счёт: {summary.averageScore}</span>
          </div>
        </div>
      </Card>

      <Card>
        {results.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-muted">
            Результаты пока не сформированы. Запустите квиз и дождитесь завершения сессии.
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <div>
                  <div className="font-medium">{item.user?.username || `Пользователь #${item.userId}`}</div>
                  <div className="mt-1 text-xs text-muted">
                    Место: {item.position} · Верно: {item.correctAnswers}/{item.totalQuestions}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-primary font-semibold">{item.totalScore} очков</div>
                  <div className="text-xs text-muted">{item.completedAt ? new Date(item.completedAt).toLocaleString('ru-RU') : '—'}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
