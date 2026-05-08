import { useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import toast from 'react-hot-toast'
import { addAnswerOption, addQuestion, createQuiz, publishQuiz } from '../api/quizzes.js'
import { createRoom } from '../api/rooms.js'

export default function CreateQuiz() {
  const [step, setStep] = useState(1)
  const [meta, setMeta] = useState({ title: '', description: '', category: '', timeLimitPerQuestion: 20 })
  const [questions, setQuestions] = useState([
    { text: '', options: [{ text: '', isCorrect: true }, { text: '', isCorrect: false }] },
  ])
  const [saving, setSaving] = useState(false)
  const [createdRoomCode, setCreatedRoomCode] = useState('')

  const updateMeta = (field) => (event) => {
    setMeta((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const updateQuestionText = (index) => (event) => {
    const next = [...questions]
    next[index].text = event.target.value
    setQuestions(next)
  }

  const updateOption = (qIndex, oIndex, field) => (event) => {
    const next = [...questions]
    next[qIndex].options[oIndex][field] = field === 'isCorrect' ? event.target.checked : event.target.value
    setQuestions(next)
  }

  const addQuestionBlock = () => {
    setQuestions((prev) => [...prev, { text: '', options: [{ text: '', isCorrect: true }, { text: '', isCorrect: false }] }])
  }

  const addOption = (qIndex) => {
    const next = [...questions]
    next[qIndex].options.push({ text: '', isCorrect: false })
    setQuestions(next)
  }

  const saveQuiz = async () => {
    setSaving(true)
    try {
      const res = await createQuiz({
        title: meta.title,
        description: meta.description,
        category: meta.category,
        timeLimitPerQuestion: Number(meta.timeLimitPerQuestion),
      })

      if (!res?.success) throw new Error(res?.message || 'Не удалось создать квиз')
      const quizId = res.data.id

      for (const q of questions) {
        if (!q.text) continue
        const qRes = await addQuestion(quizId, { text: q.text })
        const questionId = qRes.data.id
        for (const option of q.options) {
          if (!option.text) continue
          await addAnswerOption(quizId, questionId, { text: option.text, isCorrect: option.isCorrect })
        }
      }

      await publishQuiz(quizId)
      const roomRes = await createRoom({ quizId })
      const roomCode = roomRes?.data?.roomCode || ''
      setCreatedRoomCode(roomCode)
      toast.success(roomCode ? `Квиз создан. Код комнаты: ${roomCode}` : 'Квиз создан и опубликован')
      setStep(1)
      setMeta({ title: '', description: '', category: '', timeLimitPerQuestion: 20 })
      setQuestions([{ text: '', options: [{ text: '', isCorrect: true }, { text: '', isCorrect: false }] }])
    } catch (err) {
      toast.error(err.message || 'Ошибка сохранения квиза')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-2xl font-semibold mb-4">Создание квиза</h2>
        <div className="flex gap-2 text-sm text-muted">
          <span>Шаг {step} из 3</span>
        </div>
      </Card>

      {createdRoomCode && (
        <Card className="border border-primary/30 bg-primary/10">
          <div className="text-sm text-white/70">Квиз опубликован</div>
          <div className="mt-1 text-lg font-semibold">Код комнаты: {createdRoomCode}</div>
          <div className="mt-4">
            <Link
              to={`/room/host/${createdRoomCode}`}
              className="inline-flex rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white"
            >
              Перейти в комнату организатора
            </Link>
          </div>
        </Card>
      )}

      {step === 1 && (
        <Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Название" value={meta.title} onChange={updateMeta('title')} />
            <Input label="Категория" value={meta.category} onChange={updateMeta('category')} />
          </div>
          <div className="grid gap-4 md:grid-cols-2 mt-4">
            <Input label="Описание" value={meta.description} onChange={updateMeta('description')} />
            <Input label="Лимит времени (сек)" type="number" value={meta.timeLimitPerQuestion} onChange={updateMeta('timeLimitPerQuestion')} />
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={() => setStep(2)}>Далее</Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <div className="space-y-6">
            {questions.map((question, qIndex) => (
              <div key={`q-${qIndex}`} className="space-y-3">
                <Input label={`Вопрос #${qIndex + 1}`} value={question.text} onChange={updateQuestionText(qIndex)} />
                <div className="space-y-2">
                  {question.options.map((option, oIndex) => (
                    <div key={`o-${oIndex}`} className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={option.isCorrect}
                        onChange={updateOption(qIndex, oIndex, 'isCorrect')}
                      />
                      <input
                        className="input-field"
                        placeholder="Вариант ответа"
                        value={option.text}
                        onChange={updateOption(qIndex, oIndex, 'text')}
                      />
                    </div>
                  ))}
                </div>
                <Button variant="ghost" onClick={() => addOption(qIndex)}>+ Добавить вариант</Button>
              </div>
            ))}
            <Button variant="secondary" onClick={addQuestionBlock}>+ Добавить вопрос</Button>
          </div>
          <div className="mt-6 flex justify-between">
            <Button variant="ghost" onClick={() => setStep(1)}>Назад</Button>
            <Button onClick={() => setStep(3)}>Далее</Button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <h3 className="text-lg font-semibold">Предпросмотр</h3>
          <div className="mt-4 text-muted">В квизе {questions.length} вопросов.</div>
          <div className="mt-6 flex justify-between">
            <Button variant="ghost" onClick={() => setStep(2)}>Назад</Button>
            <Button onClick={saveQuiz} disabled={saving}>
              {saving ? 'Сохраняем...' : 'Опубликовать квиз'}
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
