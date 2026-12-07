import { labs } from './data/labs'

const storageKey = 'hihack-progress-v1'
export const maxNoteLength = 5000

export type LabProgress = { completed: boolean; score: number | null; note: string; checks: number[] }
export type Progress = Partial<Record<string, LabProgress>>

export const emptyLabProgress: LabProgress = { completed: false, score: null, note: '', checks: [] }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseProgress(json: string): Progress {
  const data: unknown = JSON.parse(json)
  if (!isRecord(data) || data.version !== 1 || !isRecord(data.labs)) {
    throw new Error('無法辨識進度檔格式。請選擇由 HiHack 匯出的 JSON 檔。')
  }

  const result: Progress = {}
  for (const lab of labs) {
    const item = data.labs[lab.id]
    if (item === undefined) continue
    if (!isRecord(item) || typeof item.completed !== 'boolean' ||
        typeof item.note !== 'string' || item.note.length > maxNoteLength ||
        (item.score !== null && (typeof item.score !== 'number' ||
          !Number.isInteger(item.score) || item.score < 0 || item.score > lab.questions.length)) ||
        !Array.isArray(item.checks) || !item.checks.every((index: unknown) =>
          typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < lab.checklist.length)) {
      throw new Error(`「${lab.title}」的進度資料不符合格式。`)
    }
    result[lab.id] = { completed: item.completed, score: item.score, note: item.note, checks: [...new Set<number>(item.checks)] }
  }
  return result
}

export function loadProgress(): { progress: Progress; error: string } {
  try {
    const stored = localStorage.getItem(storageKey)
    return { progress: stored ? parseProgress(stored) : {}, error: '' }
  } catch {
    return { progress: {}, error: '目前無法讀取本機進度。你仍可操作實驗並匯出這次的進度。' }
  }
}

export function serializeProgress(progress: Progress) {
  return JSON.stringify({ version: 1, labs: progress }, null, 2)
}

export function saveProgress(progress: Progress) {
  localStorage.setItem(storageKey, serializeProgress(progress))
}
