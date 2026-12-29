import { dayNumberForDate, localDateString } from './dateUtils.js'

export function activeTasks(challenge, dayNumber) {
  return challenge.tasks
    .filter((task) =>
      task.activeFromDay <= dayNumber &&
      (!task.archived || !task.archivedFromDay || dayNumber < task.archivedFromDay)
    )
    .sort((a, b) => a.order - b.order)
}

export function completedTaskCount(challenge, dayNumber) {
  const day = challenge.days[dayNumber]
  if (!day) return 0
  return activeTasks(challenge, dayNumber).reduce(
    (count, task) => count + (day.tasks[task.id] === true ? 1 : 0),
    0,
  )
}

export function dayPercentage(challenge, dayNumber) {
  const total = activeTasks(challenge, dayNumber).length
  return total ? Math.round((completedTaskCount(challenge, dayNumber) / total) * 100) : 0
}

export function challengeProgress(challenge) {
  const currentDay = dayNumberForDate(challenge.startDate, localDateString())
  let completedTasks = 0
  let expectedTasks = 0
  let completedDays = 0
  let dailyPercentages = 0
  let elapsedDays = 0

  for (let dayNumber = 1; dayNumber <= challenge.duration; dayNumber += 1) {
    const tasks = activeTasks(challenge, dayNumber)
    const completed = tasks.reduce(
      (count, task) => count + (challenge.days[dayNumber]?.tasks?.[task.id] === true ? 1 : 0),
      0,
    )
    completedTasks += completed
    if (dayNumber >= 1 && dayNumber <= Math.max(0, currentDay)) {
      expectedTasks += tasks.length
      elapsedDays += 1
      dailyPercentages += tasks.length ? (completed / tasks.length) * 100 : 0
      if (tasks.length > 0 && completed === tasks.length) completedDays += 1
    }
  }
  return {
    completedTasks,
    completedDays,
    expectedTasks,
    elapsedDays,
    remainingDays: Math.max(0, challenge.duration - Math.max(0, currentDay)),
    percentage: expectedTasks ? Math.round((completedTasks / expectedTasks) * 100) : 0,
    dailyAverage: elapsedDays ? Math.round(dailyPercentages / elapsedDays) : 0,
  }
}

export function taskStatistics(challenge) {
  const currentDay = dayNumberForDate(challenge.startDate, localDateString())
  const elapsedThrough = Math.min(challenge.duration, Math.max(0, currentDay))
  return challenge.tasks.map((task) => {
    let completed = 0
    let expected = 0
    for (let dayNumber = task.activeFromDay; dayNumber <= elapsedThrough; dayNumber += 1) {
      if (task.archived && task.archivedFromDay && dayNumber >= task.archivedFromDay) continue
      expected += 1
      if (challenge.days[dayNumber]?.tasks?.[task.id] === true) completed += 1
    }
    return { task, completed, expected, percentage: expected ? Math.round((completed / expected) * 100) : 0 }
  })
}
