import defaultTasks from '../data/tasks.json'
import { parseLocalDate, addCalendarDays, localDateString } from './dateUtils.js'
import { quoteForDate } from './quoteUtils.js'

export const STORAGE_KEY = 'forty-day-challenge'
export const QUOTE_SETTINGS_KEY = 'forty-day-quote-settings'
export const SCHEMA_VERSION = 2

export function createId(prefix = 'task') {
  if (globalThis.crypto?.randomUUID) return `${prefix}-${globalThis.crypto.randomUUID()}`
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function createChallenge({ name, startDate, duration, taskNames }) {
  if (!parseLocalDate(startDate)) throw new Error('A valid start date is required.')
  if (!Number.isInteger(duration) || duration < 1) throw new Error('A positive duration is required.')
  const tasks = taskNames.map((taskName, index) => ({
    id: createId(),
    name: taskName.trim(),
    activeFromDay: 1,
    order: index,
    archived: false,
  }))
  const days = {}
  for (let day = 1; day <= duration; day += 1) {
    days[day] = {
      date: addCalendarDays(startDate, day - 1),
      tasks: Object.fromEntries(tasks.map((task) => [task.id, false]))
    }
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    name: name.trim(),
    startDate,
    duration,
    tasks,
    days,
    notes: {},
    metadata: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  }
}

function migrateLegacy(value) {
  if (!value || typeof value !== 'object' || !parseLocalDate(value.startDate)) return null
  const tasks = defaultTasks.map((task, index) => ({
    id: task.id,
    name: task.name,
    activeFromDay: 1,
    order: index,
    archived: false,
  }))
  const duration = 40
  const days = {}
  for (let day = 1; day <= duration; day += 1) {
    const saved = value.days?.[day]?.tasks || {}
    days[day] = {
      date: addCalendarDays(value.startDate, day - 1),
      tasks: Object.fromEntries(tasks.map((task) => [task.id, saved[task.id] === true]))
    }
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    name: 'تحدي الأربعين يوماً',
    startDate: value.startDate,
    duration,
    tasks,
    days,
    notes: {},
    metadata: { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  }
}

export function normalizeChallenge(value) {
  if (!value || typeof value !== 'object') return null
  if (value.schemaVersion !== SCHEMA_VERSION) {
    const migrated = migrateLegacy(value)
    return migrated
  }
  if (!parseLocalDate(value.startDate) || !Number.isInteger(value.duration) || value.duration < 1) return null
  if (!Array.isArray(value.tasks) || value.tasks.length < 1) return null

  const tasks = value.tasks
    .filter((task) => task && typeof task.id === 'string' && typeof task.name === 'string')
    .map((task, index) => ({
      id: task.id,
      name: task.name,
      activeFromDay: Number.isInteger(task.activeFromDay) ? task.activeFromDay : 1,
      order: Number.isInteger(task.order) ? task.order : index,
      archived: task.archived === true,
      archivedFromDay: Number.isInteger(task.archivedFromDay) ? task.archivedFromDay : null,
    }))
  if (!tasks.length) return null

  const days = {}
  for (const [dayKey, valueForDay] of Object.entries(value.days || {})) {
    const day = Number(dayKey)
    if (!Number.isInteger(day) || day < 1) continue
    const saved = valueForDay?.tasks || {}
    days[day] = {
      date: addCalendarDays(value.startDate, day - 1),
      tasks: Object.fromEntries(tasks.map((task) => [task.id, saved[task.id] === true]))
    }
  }
  for (let day = 1; day <= value.duration; day += 1) {
    if (!days[day]) {
      days[day] = {
        date: addCalendarDays(value.startDate, day - 1),
        tasks: Object.fromEntries(tasks.map((task) => [task.id, false]))
      }
    }
  }
  const notes = {}
  const savedNotes = value.notes && typeof value.notes === 'object' && !Array.isArray(value.notes)
    ? value.notes
    : {}
  for (const [dayKey, savedNote] of Object.entries(savedNotes)) {
    const day = Number(dayKey)
    const text = typeof savedNote === 'string' ? savedNote : savedNote?.text
    if (!Number.isInteger(day) || day < 1 || typeof text !== 'string' || !text.trim()) continue
    notes[day] = {
      text,
      updatedAt: typeof savedNote?.updatedAt === 'string' ? savedNote.updatedAt : null,
    }
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    name: typeof value.name === 'string' && value.name.trim() ? value.name.trim() : 'تحدي شخصي',
    startDate: value.startDate,
    duration: value.duration,
    tasks: [...tasks].sort((a, b) => a.order - b.order),
    days,
    notes,
    metadata: {
      createdAt: typeof value.metadata?.createdAt === 'string' ? value.metadata.createdAt : new Date().toISOString(),
      updatedAt: typeof value.metadata?.updatedAt === 'string' ? value.metadata.updatedAt : new Date().toISOString(),
    },
  }
}

export function normalizeQuoteSettings(value) {
  const customQuotes = Array.isArray(value?.customQuotes)
    ? value.customQuotes
      .filter((quote) => quote && typeof quote.id === 'string' && typeof quote.text === 'string' && quote.text.trim())
      .map((quote) => ({ id: quote.id, text: quote.text.trim() }))
    : []
  const savedQuote = value?.dailyQuote
  const dailyQuote = savedQuote &&
    typeof savedQuote.id === 'string' &&
    typeof savedQuote.text === 'string' &&
    parseLocalDate(savedQuote.date)
    ? {
        id: savedQuote.id,
        text: savedQuote.text,
        source: savedQuote.source === 'custom' ? 'custom' : 'built-in',
        date: savedQuote.date,
      }
    : null
  return {
    enabled: value?.enabled !== false,
    customQuotes,
    dailyQuote,
  }
}

export function readQuoteSettings() {
  let settings = normalizeQuoteSettings(null)
  let canPersist = true
  try {
    const raw = window.localStorage.getItem(QUOTE_SETTINGS_KEY)
    if (raw !== null) settings = normalizeQuoteSettings(JSON.parse(raw))
  } catch (error) {
    console.error('Unable to read the saved daily quote settings.', error)
    canPersist = false
  }

  const dailyQuote = quoteForDate(settings, localDateString())
  if (dailyQuote && dailyQuote !== settings.dailyQuote) {
    settings = { ...settings, dailyQuote }
    if (canPersist) saveQuoteSettings(settings)
  }
  return settings
}

export function saveQuoteSettings(value) {
  try {
    const settings = normalizeQuoteSettings(value)
    if (!settings.dailyQuote) settings.dailyQuote = quoteForDate(settings, localDateString())
    window.localStorage.setItem(QUOTE_SETTINGS_KEY, JSON.stringify(settings))
  } catch (error) {
    console.error('Unable to save the daily quote settings.', error)
  }
}

export function readChallenge() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === null) return null
    const challenge = normalizeChallenge(JSON.parse(raw))
    if (!challenge) {
      console.warn('Stored challenge data is invalid; setup will be shown.')
      return null
    }
    if (!raw.includes(`"schemaVersion":${SCHEMA_VERSION}`)) saveChallenge(challenge)
    return challenge
  } catch (error) {
    console.error('Unable to read the saved challenge data.', error)
    return null
  }
}

export function saveChallenge(challenge) {
  try {
    const normalized = normalizeChallenge(challenge)
    if (!normalized) throw new Error('Cannot save invalid challenge data.')
    normalized.metadata.updatedAt = new Date().toISOString()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
  } catch (error) {
    console.error('Unable to save challenge data.', error)
  }
}

export function validateBackup(value) {
  if (!value || typeof value !== 'object') throw new Error('ملف النسخة الاحتياطية غير صالح.')
  if (value.schemaVersion !== SCHEMA_VERSION) throw new Error('إصدار النسخة الاحتياطية غير مدعوم.')
  if (typeof value.name !== 'string' || !value.name.trim()) throw new Error('اسم التحدي مطلوب.')
  if (!parseLocalDate(value.startDate)) throw new Error('تاريخ بداية التحدي غير صالح.')
  if (!Number.isInteger(value.duration) || value.duration < 1) throw new Error('مدة التحدي غير صالحة.')
  if (!Array.isArray(value.tasks) || value.tasks.length < 1) throw new Error('يجب أن يحتوي التحدي على مهمة واحدة على الأقل.')
  if (!value.tasks.every((task) => task && typeof task.id === 'string' && typeof task.name === 'string')) {
    throw new Error('بيانات المهام غير صالحة.')
  }
  if (!value.days || typeof value.days !== 'object') throw new Error('سجل الأيام مفقود.')
  const challenge = normalizeChallenge(value)
  if (!challenge) throw new Error('تعذر التحقق من بيانات النسخة الاحتياطية.')
  return challenge
}
