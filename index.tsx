import { Script, LiveActivity } from "scripting"
import { Titans } from "./live_activity"
import { initial, type State } from "./workout_model"

const key = "titans.session.v104"
const logKey = "titans.diagnostic.v104"
const shared = { shared: true }

async function main() {
  try {
    const diagnostic = Storage.get<string>(logKey, shared)
    if (diagnostic && diagnostic.startsWith("Ошибка")) {
      await Dialog.alert({ title: "ТИТАНЫ · диагностика", message: diagnostic })
    }
    const previous = Storage.get<{ id: string; state?: State }>(key, shared)
      ?? Storage.get<{ id: string; state?: State }>("titans_session")
    if (previous?.id) {
      try {
        const old = await LiveActivity.from(previous.id, "TitansV3")
        if (old) await old.end({ ...initial(Date.now()), step: 6 }, { dismissTimeInterval: 0 })
      } catch (error) {
        console.warn("Previous activity cleanup:", String(error))
      }
    }
    Storage.remove(key, shared)
    const before = await LiveActivity.getAllActivitiesIds()
    const activity = Titans()
    const state = initial(Date.now())
    const started = await activity.start(state)
    if (!started) throw new Error("Не удалось запустить Live Activity")
    const after = await LiveActivity.getAllActivitiesIds()
    const id = after.find(item => !before.includes(item))
    if (!id) throw new Error("Не найден ID тренировки")
    if (!Storage.set(key, { id, step: 0, session: state.session, state }, shared)) throw new Error("Не удалось сохранить тренировку")
    Storage.set(logKey, "Карточка создана.", shared)
    console.log("ТИТАНЫ 1.0.10 запущены")
  } catch (error) {
    console.error(String(error))
    await Dialog.alert({ title: "Ошибка запуска", message: String(error) })
  } finally {
    Script.exit()
  }
}
main()
