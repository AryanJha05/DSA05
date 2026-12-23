import { useEffect, useState } from 'react'

const millisecondsPerDay = 86400000

// A local civil date encoded as a UTC day ordinal, not an instant or UTC deadline.
export function epoch(now = new Date(), offsetMinutes = now.getTimezoneOffset()) {
  return Math.floor((now.getTime() - offsetMinutes * 60000) / millisecondsPerDay)
}

export function calendarDate(ordinal: number) {
  return new Date(ordinal * millisecondsPerDay).toISOString().slice(0, 10)
}

export function day(delta = 0) {
  return calendarDate(epoch() - delta)
}

export function reviewEntry(times: number, today = epoch()) {
  return { due: today + (times ? Math.min(60, 2 ** Math.min(times - 1, 6)) : 0), times }
}

// Recheck when returning to a tab and periodically while it remains open.
export function useCalendarDay() {
  const [, setToday] = useState(epoch)
  useEffect(() => {
    const refresh = () => setToday(epoch())
    const timer = window.setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return epoch()
}
