import { describe, expect, it } from 'vitest'
import { addCalendarDays, localDateString } from './dateUtils.js'
import { challengeProgress, dayPercentage, taskStatistics } from './progressUtils.js'

function makeChallenge({ startDate = localDateString(), tasks = [], days = {}, duration = 3 } = {}) {
  return { startDate, tasks, days, duration }
}

describe('dayPercentage', () => {
  it('calculates completed active tasks and excludes archived tasks on later days', () => {
    const challenge = makeChallenge({
      tasks: [
        { id: 'active', activeFromDay: 1, order: 0, archived: false },
        { id: 'archived', activeFromDay: 1, archivedFromDay: 3, order: 1, archived: true },
      ],
      days: {
        2: { tasks: { active: true, archived: false } },
        3: { tasks: { active: true, archived: true } },
      },
    })

    expect(dayPercentage(challenge, 2)).toBe(50)
    expect(dayPercentage(challenge, 3)).toBe(100)
    expect(dayPercentage(challenge, 4)).toBe(0)
  })

  it('returns zero when there are no active tasks', () => {
    expect(dayPercentage(makeChallenge(), 1)).toBe(0)
  })
})

describe('challengeProgress', () => {
  it('summarizes completed tasks and elapsed-day progress', () => {
    const challenge = makeChallenge({
      tasks: [{ id: 'task', activeFromDay: 1, order: 0, archived: false }],
      days: {
        1: { tasks: { task: true } },
        2: { tasks: { task: false } },
      },
    })

    expect(challengeProgress(challenge)).toEqual({
      completedTasks: 1,
      completedDays: 1,
      expectedTasks: 1,
      elapsedDays: 1,
      remainingDays: 2,
      percentage: 100,
      dailyAverage: 100,
    })
  })

  it('returns zeroed metrics for an empty challenge before it starts', () => {
    const challenge = makeChallenge({
      startDate: addCalendarDays(localDateString(), 1),
      tasks: [],
      duration: 2,
    })

    expect(challengeProgress(challenge)).toEqual({
      completedTasks: 0,
      completedDays: 0,
      expectedTasks: 0,
      elapsedDays: 0,
      remainingDays: 2,
      percentage: 0,
      dailyAverage: 0,
    })
  })
})

describe('taskStatistics', () => {
  it('limits archived task statistics to days before the archive date', () => {
    const challenge = makeChallenge({
      startDate: addCalendarDays(localDateString(), -1),
      tasks: [{ id: 'task', activeFromDay: 1, archivedFromDay: 2, order: 0, archived: true }],
      days: {
        1: { tasks: { task: true } },
        2: { tasks: { task: false } },
      },
    })

    expect(taskStatistics(challenge)).toEqual([
      {
        task: challenge.tasks[0],
        completed: 1,
        expected: 1,
        percentage: 100,
      },
    ])
  })

  it('returns an empty list when there are no tasks', () => {
    expect(taskStatistics(makeChallenge())).toEqual([])
  })
})
