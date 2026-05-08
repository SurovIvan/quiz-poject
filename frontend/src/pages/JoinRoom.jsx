import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Input from '../components/ui/Input.jsx'
import toast from 'react-hot-toast'
import { joinRoom } from '../api/rooms.js'

export default function JoinRoom() {
  const [code, setCode] = useState('')
  const navigate = useNavigate()

  const handleJoin = async () => {
    try {
      const res = await joinRoom({ roomCode: code.trim().toUpperCase() })
      if (res?.success) {
        toast.success('Вы вошли в комнату')
        navigate(`/room/play/${code.trim().toUpperCase()}`)
      } else {
        toast.error(res?.message || 'Не удалось войти')
      }
    } catch (err) {
      toast.error('Ошибка входа в комнату')
    }
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="glass w-full max-w-lg">
        <h2 className="text-2xl font-semibold mb-4">Присоединиться к комнате</h2>
        <Input
          label="Код комнаты"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Например, A1B2C3"
        />
        <div className="mt-4">
          <Button onClick={handleJoin} className="w-full">Присоединиться</Button>
        </div>
      </Card>
    </div>
  )
}
