export default function Leaderboard({ items = [] }) {
  if (!items.length) {
    return <div className="text-white/60">Пока нет результатов</div>
  }

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div
          key={`${item.userId}-${index}`}
          className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-2"
        >
          <div className="flex items-center gap-3">
            <span className="text-white/50">#{index + 1}</span>
            <span className="font-medium">{item.username || 'Игрок'}</span>
          </div>
          <span className="font-semibold text-primary">{item.score}</span>
        </div>
      ))}
    </div>
  )
}
