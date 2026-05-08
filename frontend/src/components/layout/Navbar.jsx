import { Link, NavLink } from 'react-router-dom'
import Button from '../ui/Button.jsx'
import { useAuth } from '../../hooks/useAuth.js'

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth()
  const role = user?.role
  const navClass = ({ isActive }) => (isActive ? 'text-primary' : 'text-white/70 hover:text-white')

  return (
    <nav className="flex items-center justify-between py-6">
      <Link to="/" className="text-xl font-semibold">
        VK Викторина
      </Link>
      <div className="flex items-center gap-4 text-sm">
        {isAuthenticated && (
          <>
            <NavLink to="/dashboard" className={navClass}>Кабинет</NavLink>
            {role === 'ORGANIZER' && (
              <>
                <NavLink to="/quizzes/my" className={navClass}>Мои квизы</NavLink>
                <NavLink to="/quizzes/create" className={navClass}>Создать квиз</NavLink>
              </>
            )}
            {role !== 'ORGANIZER' && (
              <NavLink to="/history" className={navClass}>История</NavLink>
            )}
            <NavLink to="/profile" className={navClass}>Профиль</NavLink>
          </>
        )}
        <NavLink to="/join" className={navClass}>Войти в комнату</NavLink>
      </div>
      <div className="flex items-center gap-3">
        {isAuthenticated ? (
          <Button variant="secondary" onClick={logout}>Выйти</Button>
        ) : (
          <Link to="/login" className="rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white">
            Войти
          </Link>
        )}
      </div>
    </nav>
  )
}
