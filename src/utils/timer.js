// 运行时只保存截止时间，暂停时只保留剩余毫秒。定时器刷新界面，不负责累减秒数。
export function remainingMs(timer, now) {
  if (!timer) return 0
  if (timer.endAt === 0) return timer.remaining
  return Math.min(timer.minutes * 60000, Math.max(0, timer.endAt - now))
}
export function togglePause(timer, now) {
  if (timer.endAt) {
    const remaining = remainingMs(timer, now)
    return remaining > 0 ? { ...timer, remaining, endAt: 0 } : timer
  }
  return { ...timer, endAt: now + timer.remaining }
}
export function sessionFrom(timer, now) {
  const seconds = Math.floor((timer.minutes * 60000 - remainingMs(timer, now)) / 1000)
  if (!seconds) return null
  const end = timer.endAt && timer.endAt <= now ? timer.endAt : now
  return { id: timer.id, title: timer.title, seconds, end }
}
