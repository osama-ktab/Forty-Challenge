import { useCallback, useState } from 'react'
import { dayNumberForDate, localDateString } from '../utils/dateUtils.js'
import { readChallenge, saveChallenge, createChallenge, createId } from '../utils/storage.js'

export function useChallenge() {
  const [challenge, setChallenge] = useState(() => readChallenge())

  const commit = useCallback((nextChallenge) => {
    saveChallenge(nextChallenge)
    setChallenge(nextChallenge)
  }, [])

  const startChallenge = useCallback((setup) => {
    commit(createChallenge(setup))
  }, [commit])

  const replaceChallenge = useCallback((nextChallenge) => {
    commit(nextChallenge)
  }, [commit])

  const updateTask = useCallback((dayNumber, taskId, completed) => {
    if (!challenge || !challenge.days[dayNumber]) return
    const todayDay = dayNumberForDate(challenge.startDate, localDateString())
    if (dayNumber > todayDay) return
    const task = challenge.tasks.find((item) => item.id === taskId)
    if (!task || task.archived || dayNumber < task.activeFromDay) return

    const nextChallenge = {
      ...challenge,
      days: {
        ...challenge.days,
        [dayNumber]: {
          ...challenge.days[dayNumber],
          tasks: { ...challenge.days[dayNumber].tasks, [taskId]: completed },
        },
      },
    }
    commit(nextChallenge)
  }, [challenge, commit])

  const updateNote = useCallback((dayNumber, text) => {
    if (!challenge || !Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > challenge.duration) return
    const existing = challenge.notes?.[dayNumber]
    if (existing?.text === text) return

    const notes = { ...challenge.notes }
    if (!text.trim()) {
      delete notes[dayNumber]
    } else {
      notes[dayNumber] = { text, updatedAt: new Date().toISOString() }
    }
    commit({ ...challenge, notes })
  }, [challenge, commit])

  const addTask = useCallback((name, activeFromDay) => {
    if (!challenge) return
    const trimmed = name.trim()
    if (!trimmed) return
    const task = {
      id: createId(),
      name: trimmed,
      activeFromDay,
      order: challenge.tasks.length,
      archived: false,
    }
    const days = { ...challenge.days }
    for (let day = 1; day <= challenge.duration; day += 1) {
      if (day >= activeFromDay) {
        days[day] = { ...days[day], tasks: { ...days[day].tasks, [task.id]: false } }
      }
    }
    commit({ ...challenge, tasks: [...challenge.tasks, task], days })
  }, [challenge, commit])

  const editTask = useCallback((taskId, name) => {
    if (!challenge) return
    commit({
      ...challenge,
      tasks: challenge.tasks.map((task) => task.id === taskId ? { ...task, name: name.trim() } : task),
    })
  }, [challenge, commit])

  const archiveTask = useCallback((taskId) => {
    if (!challenge) return
    const currentDay = Math.max(1, dayNumberForDate(challenge.startDate, localDateString()))
    commit({
      ...challenge,
      tasks: challenge.tasks.map((task) => task.id === taskId
        ? { ...task, archived: true, archivedFromDay: currentDay }
        : task),
    })
  }, [challenge, commit])

  const reorderTasks = useCallback((taskIds) => {
    if (!challenge) return
    commit({
      ...challenge,
      tasks: taskIds
        .map((id, order) => {
          const task = challenge.tasks.find((item) => item.id === id)
          return task ? { ...task, order } : null
        })
        .filter(Boolean),
    })
  }, [challenge, commit])

  const changeChallengeDuration = useCallback((duration) => {
    if (!challenge || !Number.isInteger(duration) || duration < 1) return
    const days = { ...challenge.days }
    for (let day = 1; day <= duration; day += 1) {
      if (!days[day]) {
        days[day] = {
          date: '',
          tasks: Object.fromEntries(
            challenge.tasks.map((task) => [task.id, false]),
          ),
        }
      }
    }
    commit({ ...challenge, duration, days })
  }, [challenge, commit])

  const updateChallengeName = useCallback((name) => {
    if (!challenge || !name.trim()) return
    commit({ ...challenge, name: name.trim() })
  }, [challenge, commit])

  return {
    challenge,
    startChallenge,
    replaceChallenge,
    updateTask,
    updateNote,
    addTask,
    editTask,
    archiveTask,
    reorderTasks,
    changeChallengeDuration,
    updateChallengeName,
  }
}
