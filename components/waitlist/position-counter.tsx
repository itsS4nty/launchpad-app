'use client'

import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'

type PositionCounterProps = {
  value: number
  compact?: boolean
}

export function PositionCounter({ value, compact = false }: PositionCounterProps) {
  const count = useMotionValue(0)
  const rounded = useTransform(count, (latest) => Math.round(latest))
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    const controls = animate(count, value, { duration: 0.9 })
    const unsubscribe = rounded.on('change', (latest) => {
      setDisplayValue(latest)
    })
    return () => {
      controls.stop()
      unsubscribe()
    }
  }, [count, rounded, value])

  return (
    <div className="text-center">
      <motion.p className={`${compact ? 'text-3xl' : 'text-5xl'} font-mono font-semibold text-[#F5F5F5]`}>
        #{displayValue}
      </motion.p>
      <p className="mt-1 text-xs text-[#666666]">your current position</p>
    </div>
  )
}
