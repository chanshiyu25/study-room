// 使用本地年月日，避免把凌晨的任务归到 UTC 的前一天。
const pad = n => String(n).padStart(2, '0')
export function dayKey(value = Date.now()) {
  const d = new Date(value)
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
}
export const dateAt = key => new Date(key + 'T12:00:00')
export function shiftDay(key, step) {
  const d = dateAt(key)
  d.setDate(d.getDate() + step)
  return dayKey(d)
}
export function dayDiff(from, to) {
  // 同一个当地时刻相减再四舍五入，兼容夏令时的 23 或 25 小时日。
  return Math.round((dateAt(to) - dateAt(from)) / 86400000)
}
export const weekName = key => '日一二三四五六'[dateAt(key).getDay()]
export const monthDay = key => Number(key.slice(5, 7)) + '月' + Number(key.slice(8)) + '日'
export const clock = ms => pad(new Date(ms).getHours()) + ':' + pad(new Date(ms).getMinutes())
export function countdown(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000))
  return pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60)
}
export function duration(seconds) {
  if (seconds < 60) return seconds + ' 秒'
  const s = seconds % 60
  return Math.floor(seconds / 60) + ' 分钟' + (s ? ' ' + s + ' 秒' : '')
}
export function greeting(hour) {
  if (hour < 6) return '夜深了'
  if (hour < 12) return '早上好！'
  if (hour < 14) return '中午好！'
  if (hour < 18) return '下午好！'
  return '晚上好！'
}
