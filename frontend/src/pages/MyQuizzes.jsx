import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Loader from '../components/ui/Loader.jsx'
import toast from 'react-hot-toast'
import { deleteQuiz, getMyQuizzes, publishQuiz, unpublishQuiz } from '../api/quizzes.js'
import { createRoom } from '../api/rooms.js'

export default function MyQuizzes() {
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [roomCodes, setRoomCodes] = useState({})

  const load = async () => {
    setLoading(true)
    try {
      const res = await getMyQuizzes()
      setQuizzes(res?.data || [])
    } catch (err) {
      toast.error('Не удалось загрузить квизы')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handlePublish = async (quizId, isPublished) => {
    try {
      if (isPublished) await unpublishQuiz(quizId)
      else await publishQuiz(quizId)
      toast.success('Статус обновлен')
      load()
    } catch (err) {
      toast.error('Ошибка обновления статуса')
    }
  }

  const handleDelete = async (quizId) => {
    try {
      const res = await deleteQuiz(quizId)
      toast.success(res?.message || 'Квиз удален')
      load()
    } catch (err) {
      toast.error('Ошибка удаления')
    }
  }

  const handleCreateRoom = async (quizId) => {
    try {
      const res = await createRoom({ quizId })
      const roomCode = res?.data?.roomCode
      if (roomCode) {
        setRoomCodes((prev) => ({ ...prev, [quizId]: roomCode }))
        toast.success(`Код комнаты: ${roomCode}`)
      }
    } catch (err) {
      toast.error('Не удалось создать комнату')
    }
  }

  if (loading) return <Loader />

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-2xl font-semibold">Мои квизы</h2>
        <p className="text-sm text-muted mt-2">Черновики, публикации и комнаты в одном месте.</p>
      </Card>

      {quizzes.length === 0 && (
        <Card>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-muted">
            У вас пока нет квизов. Создайте первый и опубликуйте его, чтобы открыть комнату.
          </div>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {quizzes.map((quiz) => {
          const questionsCount = quiz._count?.questions ?? quiz.questions?.length ?? 0

          return (
            <Card key={quiz.id} className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">{quiz.title}</h3>
                <p className="text-muted">Вопросов: {questionsCount}</p>
                <p className="text-sm text-white/70 mt-2">
                  Код комнаты: {roomCodes[quiz.id] || quiz.rooms?.[0]?.roomCode || 'нет'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-white/70">
                <span className="badge">{quiz.isPublished ? 'Опубликован' : 'Черновик'}</span>
                <span className="badge">Комнат: {quiz._count?.rooms || 0}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" onClick={() => handlePublish(quiz.id, quiz.isPublished)}>
                  {quiz.isPublished ? 'Снять с публикации' : 'Опубликовать'}
                </Button>
                {!quiz.rooms?.[0]?.roomCode && !roomCodes[quiz.id] && (
                  <Button variant="secondary" onClick={() => handleCreateRoom(quiz.id)}>
                    Создать комнату
                  </Button>
                )}
                {(roomCodes[quiz.id] || quiz.rooms?.[0]?.roomCode) && (
                  <Link
                    to={`/room/host/${roomCodes[quiz.id] || quiz.rooms?.[0]?.roomCode}`}
                    className="inline-flex items-center rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white"
                  >
                    Перейти в комнату
                  </Link>
                )}
                <Button variant="danger" onClick={() => handleDelete(quiz.id)}>Удалить</Button>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
