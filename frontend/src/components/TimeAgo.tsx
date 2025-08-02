import { useState, useEffect } from 'react'
import { formatDate } from '@/lib/utils'

interface TimeAgoProps {
  date: string | Date
  className?: string
}

export default function TimeAgo({ date, className = '' }: TimeAgoProps) {
  const [timeAgo, setTimeAgo] = useState(formatDate(date))

  useEffect(() => {
    // Update immediately
    const updateTime = () => {
      const newTimeAgo = formatDate(date)
      setTimeAgo(newTimeAgo)
    }
    
    updateTime()

    // Update every 30 seconds
    const interval = setInterval(updateTime, 30000)

    return () => clearInterval(interval)
  }, [date])

  return <span className={className}>{timeAgo}</span>
} 