export type Action = "edit" | "cancel" | "weightDown" | "weightUp" | "repsDown" | "repsUp" | "done" | "save" | "skip" | "undo" | "finish"
export type Result = { step: number; status: "done" | "adjusted" | "skipped"; plannedWeight: number; plannedReps: number; weight: number | null; reps: number | null }
export type State = { step: number; session: number; start: number; end: number; revision: number; editing: boolean; weight: number; reps: number; results: Result[]; canUndo: boolean }
export type Params = { step: number; session: number; revision: number; action: Action }

export const TOTAL = 6
export const exercises = [
  { name: "Румынская тяга", weight: 20, reps: 12 },
  { name: "Жим гантелей", weight: 10, reps: 12 }
]
export function plan(step: number) {
  return exercises[Math.max(0, Math.min(Math.floor(step / 3), exercises.length - 1))]
}
export function initial(now: number): State {
  return { step: 0, session: now, start: now, end: now, revision: 0, editing: false, weight: plan(0).weight, reps: plan(0).reps, results: [], canUndo: false }
}
export function transition(s: State, action: Action, now: number): State | null {
  if (s.step >= TOTAL) return null
  const p = plan(s.step)
  const next = { ...s, revision: s.revision + 1 }
  if (action === "edit" && !s.editing) return { ...next, editing: true }
  if (action === "cancel" && s.editing) return { ...next, editing: false, weight: p.weight, reps: p.reps }
  if (s.editing && action === "weightDown") return { ...next, weight: Math.max(0, s.weight - 2.5) }
  if (s.editing && action === "weightUp") return { ...next, weight: Math.min(500, s.weight + 2.5) }
  if (s.editing && action === "repsDown") return { ...next, reps: Math.max(1, s.reps - 1) }
  if (s.editing && action === "repsUp") return { ...next, reps: Math.min(200, s.reps + 1) }
  if (!(action === "done" && !s.editing || (action === "save" || action === "skip") && s.editing)) return null
  const skipped = action === "skip"
  const weight = action === "done" ? p.weight : s.weight
  const reps = action === "done" ? p.reps : s.reps
  const status = skipped ? "skipped" : weight !== p.weight || reps !== p.reps ? "adjusted" : "done"
  const result: Result = { step: s.step, status, plannedWeight: p.weight, plannedReps: p.reps, weight: skipped ? null : weight, reps: skipped ? null : reps }
  const step = s.step + 1
  const rest = !skipped && step < TOTAL
  return { ...next, step, editing: false, weight: plan(step).weight, reps: plan(step).reps, start: now, end: rest ? now + 60000 : now, results: [...s.results, result], canUndo: true }
}
