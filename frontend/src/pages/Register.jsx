import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'PLAYER' })

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const setRole = (role) => () => {
    setForm((prev) => ({ ...prev, role }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const ok = await register(form)
    if (ok) navigate('/dashboard')
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <Card className="glass w-full max-w-lg">
        <h2 className="text-2xl font-semibold mb-6">Регистрация</h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input label="Имя пользователя" value={form.username} onChange={handleChange('username')} />
          <Input label="Email" type="email" value={form.email} onChange={handleChange('email')} />
          <Input label="Пароль" type="password" value={form.password} onChange={handleChange('password')} />
          <p className="text-xs text-muted -mt-2">
            Пароль должен быть не менее 6 символов.
          </p>
          <div className="flex gap-3">
            <Button type="button" variant={form.role === 'ORGANIZER' ? 'primary' : 'ghost'} onClick={setRole('ORGANIZER')}>
              Организатор
            </Button>
            <Button type="button" variant={form.role === 'PLAYER' ? 'primary' : 'ghost'} onClick={setRole('PLAYER')}>
              Участник
            </Button>
          </div>
          <Button type="submit" className="w-full">Зарегистрироваться</Button>
        </form>
        <p className="text-sm text-muted mt-4">
          Уже есть аккаунт? <Link className="text-primary" to="/login">Войти</Link>
        </p>
      </Card>
    </div>
  )
}
