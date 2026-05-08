import { Link } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="mx-auto max-w-3xl space-y-6 py-8">
        <div className="space-y-6">
          <h1 className="text-4xl font-bold leading-tight">
            Создавай квизы. Вовлекай аудиторию.
          </h1>
          <p className="text-muted">
            Платформа для интерактивных опросов в реальном времени. Управляй комнатами, считай очки и получай
            результаты мгновенно.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/register">
              <Button>Создать квиз</Button>
            </Link>
            <Link to="/join">
              <Button variant="secondary">Присоединиться</Button>
            </Link>
          </div>
          <div className="text-sm text-muted">Уже проведено 128 квизов</div>
        </div>
      </section>
    </div>
  )
}
