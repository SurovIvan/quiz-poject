import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Loader from '../components/ui/Loader.jsx'
import { getQuizById } from '../api/quizzes.js'

export default function QuizDetail() {
  const { id } = useParams()
  const [quiz, setQuiz] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getQuizById(id)
        setQuiz(res?.data || null)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <Loader />
  if (!quiz) return <Card>Квиз не найден</Card>

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-2xl font-semibold">{quiz.title}</h2>
        <p className="text-muted mt-2">{quiz.description || 'Описание не задано'}</p>
      </Card>
      <Card>
        <h3 className="text-lg font-semibold mb-4">Вопросы</h3>
        <div className="space-y-4">
          {quiz.questions?.map((q) => (
            <div key={q.id} className="rounded-xl bg-white/5 p-4">
              <div className="font-medium">{q.text}</div>
              <ul className="mt-2 list-disc list-inside text-muted">
                {q.answerOptions?.map((opt) => (
                  <li key={opt.id}>{opt.text}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
