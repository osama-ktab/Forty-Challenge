import { describe, expect, it } from 'vitest'
import { SCHEMA_VERSION, normalizeChallenge, validateBackup } from './storage.js'

function makeBackup(overrides = {}) {
  return {
    schemaVersion: SCHEMA_VERSION,
    name: 'Test challenge',
    startDate: '2026-01-01',
    duration: 2,
    tasks: [{ id: 'task-1', name: 'Read', activeFromDay: 1, order: 0, archived: false }],
    days: {
      1: { tasks: { 'task-1': true } },
    },
    ...overrides,
  }
}

describe('normalizeChallenge', () => {
  it('normalizes valid challenge data and preserves archived task history', () => {
    const value = makeBackup({
      tasks: [
        { id: 'task-1', name: 'Read', activeFromDay: 1, archived: true, archivedFromDay: 2 },
        null,
      ],
      days: { 1: { tasks: { 'task-1': true } } },
    })

    const normalized = normalizeChallenge(value)

    expect(normalized.tasks).toEqual([
      {
        id: 'task-1',
        name: 'Read',
        activeFromDay: 1,
        order: 0,
        archived: true,
        archivedFromDay: 2,
      },
    ])
    expect(normalized.days[1].tasks['task-1']).toBe(true)
    expect(normalized.days[2].tasks['task-1']).toBe(false)
    expect(normalizeChallenge(null)).toBeNull()
  })

  it('returns null when required challenge structure is invalid', () => {
    expect(normalizeChallenge(makeBackup({ duration: 0 }))).toBeNull()
    expect(normalizeChallenge(makeBackup({ tasks: [] }))).toBeNull()
    expect(normalizeChallenge(makeBackup({ startDate: 'not-a-date' }))).toBeNull()
  })

  it('supplies defaults for missing optional task and day values', () => {
    const normalized = normalizeChallenge(makeBackup({
      tasks: [{ id: 'task-1', name: 'Read' }],
      days: {},
    }))

    expect(normalized.tasks[0]).toEqual({
      id: 'task-1',
      name: 'Read',
      activeFromDay: 1,
      order: 0,
      archived: false,
      archivedFromDay: null,
    })
    expect(normalized.days[1].tasks['task-1']).toBe(false)
  })
})

describe('validateBackup', () => {
  it('accepts and normalizes a valid backup', () => {
    expect(validateBackup(makeBackup()).days[1].tasks['task-1']).toBe(true)
  })

  it.each([
    [null, /غير صالح/],
    [makeBackup({ schemaVersion: -1 }), /غير مدعوم/],
    [makeBackup({ name: ' ' }), /اسم التحدي/],
    [makeBackup({ startDate: '2026-02-30' }), /تاريخ بداية/],
    [makeBackup({ duration: 0 }), /مدة التحدي/],
    [makeBackup({ tasks: [] }), /مهمة واحدة/],
    [makeBackup({ tasks: [{ id: 1, name: 'Read' }] }), /بيانات المهام/],
    [makeBackup({ days: null }), /سجل الأيام/],
  ])('rejects invalid backup data: %s', (value, error) => {
    expect(() => validateBackup(value)).toThrow(error)
  })
})
