import { useTimer } from '../../hooks/useTimer.js'
import { formatTime } from '../../utils/formatTime.js'

export default function Timer({ seconds }) {
  const { secondsLeft, isUrgent } = useTimer(seconds)
  const pct = seconds > 0 ? (secondsLeft / seconds) * 100 : 0

  return (
    <div className="flex items-center gap-3">
      <div className="h-12 w-12 rounded-full border-4 border-white/20 relative">
        <div
          className={`absolute inset-0 rounded-full border-4 ${isUrgent ? 'border-danger animate-pulse' : 'border-primary'}`}
          style={{
            clipPath: `inset(${100 - pct}% 0 0 0)`,
          }}
        />
      </div>
      <span className={`text-lg font-semibold ${isUrgent ? 'text-danger' : ''}`}>{formatTime(secondsLeft)}</span>
    </div>
  )
}
