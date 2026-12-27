import { AppIntentManager, AppIntentProtocol, LiveActivity } from "scripting"
import { registerTitans } from "./activity_builder"
import { TOTAL, plan, transition, type State, type Params } from "./workout_model"

type Session = { id: string; step: number; session: number; state: State; previous?: State }
const key = "titans.session.v104"
const logKey = "titans.diagnostic.v104"
const shared = { shared: true }

function record(message: string) {
  Storage.set(logKey, message, shared)
  console.log(message)
}

export const CompleteSet = AppIntentManager.register({
  name: "TitansCompleteSet104",
  protocol: AppIntentProtocol.LiveActivityIntent,
  perform: async (params: Params) => {
    try {
      const saved = Storage.get<Session>(key, shared)
      if (!saved?.state) throw new Error("Сессия не найдена. Запусти новую тренировку.")
      const s = saved.state
      if (!params || s.session !== params.session || s.step !== params.step || s.revision !== params.revision) return
      let activity
      try {
        activity = await LiveActivity.from(saved.id, "TitansV3")
      } catch (error) {
        if (!String(error).includes("not registered")) throw error
        registerTitans(CompleteSet)
        activity = await LiveActivity.from(saved.id, "TitansV3")
      }
      if (!activity) throw new Error("Не удалось получить активную карточку")
      if (params.action === "finish") {
        if (s.step !== TOTAL) return
        const ok = await activity.end(s, { dismissTimeInterval: 0 })
        if (ok === false) throw new Error("Не удалось завершить карточку")
        Storage.set("titans.lastWorkout.v108", s.results, shared)
        record("Тренировка завершена: " + s.results.length)
        return
      }
      let next: State | null
      let previous = saved.previous
      if (params.action === "undo") {
        if (!previous || s.editing || !s.canUndo) return
        const p = plan(previous.step)
        next = { ...previous, revision: s.revision + 1, editing: false, weight: p.weight, reps: p.reps, canUndo: false }
        previous = undefined
      } else {
        next = transition(s, params.action, Date.now())
        if (!next) return
        if (next.step !== s.step) previous = s
      }
      const ok = await activity.update(next)
      if (ok === false) throw new Error("Обновление карточки отклонено")
      const updated: Session = { id: saved.id, session: next.session, step: next.step, state: next }
      if (previous) updated.previous = previous
      if (!Storage.set(key, updated, shared)) throw new Error("Не удалось сохранить прогресс")
      record("Действие: " + params.action + " · " + next.step + "/" + TOTAL)
    } catch (error) {
      record("Ошибка кнопки: " + String(error))
      console.error(String(error))
    }
  }
})
