import { useState } from 'react'
import Card from '../components/ui/Card.jsx'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth.js'
import { changePassword, updateProfile } from '../api/users.js'

export default function Profile() {
  const { user, refreshUser } = useAuth()
  const [profile, setProfile] = useState({
    username: user?.username || '',
    email: user?.email || '',
  })
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })

  const handleProfile = async () => {
    try {
      await updateProfile(profile)
      toast.success('Профиль обновлен')
      refreshUser()
    } catch (err) {
      toast.error('Ошибка обновления профиля')
    }
  }

  const handlePassword = async () => {
    try {
      await changePassword(passwords)
      toast.success('Пароль изменен')
      setPasswords({ currentPassword: '', newPassword: '' })
    } catch (err) {
      const message = err?.response?.data?.message || 'Ошибка изменения пароля'
      toast.error(message)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-2xl font-semibold">Профиль</h2>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold mb-4">Основные данные</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Имя пользователя" value={profile.username} onChange={(e) => setProfile({ ...profile, username: e.target.value })} />
          <Input label="Email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
        </div>
        <div className="mt-4">
          <Button onClick={handleProfile}>Сохранить</Button>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold mb-4">Смена пароля</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Текущий пароль"
            type="password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
          />
          <Input
            label="Новый пароль"
            type="password"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
          />
        </div>
        <div className="mt-4">
          <Button variant="secondary" onClick={handlePassword}>Обновить пароль</Button>
        </div>
      </Card>
    </div>
  )
}
