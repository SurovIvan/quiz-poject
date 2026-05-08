import { AnimatePresence, motion } from 'framer-motion'

export default function EmojiRain({ items = [] }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {items.map((item, index) => (
          <motion.span
            key={`${item.id}-${index}`}
            initial={{ opacity: 0, y: 120, x: item.x }}
            animate={{ opacity: 1, y: -600, rotate: 360 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
            className="absolute text-2xl"
            style={{ left: `${item.x}%`, bottom: '0%' }}
          >
            {item.emoji}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}
