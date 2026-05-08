import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import { useAuth } from '../hooks/useAuth.js'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const ok = await login(form)
    if (ok) navigate('/dashboard')
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <Card className="glass w-full max-w-lg">
        <h2 className="text-2xl font-semibold mb-6">Вход</h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input label="Email" type="email" value={form.email} onChange={handleChange('email')} />
          <Input label="Пароль" type="password" value={form.password} onChange={handleChange('password')} />
          <Button type="submit" className="w-full">Войти</Button>
        </form>
        <p className="text-sm text-muted mt-4">
          Нет аккаунта? <Link className="text-primary" to="/register">Зарегистрироваться</Link>
        </p>
      </Card>
    </div>
  )
}
