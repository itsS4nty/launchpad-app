'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface PositionCounterProps {
  position: number
  compact?: boolean
}

export function PositionCounter({ position, compact = false }: PositionCounterProps) {
  const [displayPos, setDisplayPos] = useState(0)

  useEffect(() => {
    // Animated count-in
    const target = position
    const duration = 800
    const stepTime = 16
    const steps = Math.ceil(duration / stepTime)
    let current = 0
    let step = 0

    const timer = setInterval(() => {
      step++
      // Ease-out
      const progress = 1 - Math.pow(1 - step / steps, 3)
      current = Math.round(progress * target)
      setDisplayPos(current)

      if (step >= steps) {
        setDisplayPos(target)
        clearInterval(timer)
      }
    }, stepTime)

    return () => clearInterval(timer)
  }, [position])

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={compact ? 'text-center' : 'text-center'}
    >
      <p
        className={`font-mono font-bold text-[#F5F5F5] ${
          compact ? 'text-3xl' : 'text-5xl'
        }`}
      >
        #{displayPos}
      </p>
      <p className={`mt-1 text-[#666666] ${compact ? 'text-xs' : 'text-sm'}`}>
        your current position
      </p>
    </motion.div>
  )
}
