import { Script, LiveActivity, Dialog } from "scripting"
import { Titans } from "./live_activity"

const key = "titans.session.v104"
const logKey = "titans.diagnostic.v104"
const shared = { shared: true }

async function main() {
  try {
    const previousDiagnostic = Storage.get<string>(logKey, shared)
    if (previousDiagnostic) {
      await Dialog.alert({ title: "ТИТАНЫ · диагностика", message: previousDiagnostic })
    }
    const previous = Storage.get<{ id: string }>(key, shared)
      ?? Storage.get<{ id: string }>("titans_session")
    if (previous?.id) {
      try {
        const old = await LiveActivity.from(previous.id, "TitansV3")
        const now = Date.now()
        if (old) await old.end({ step: 6, session: now, start: now, end: now }, { dismissTimeInterval: 0 })
      } catch (error) {
        console.warn("Previous activity cleanup:", String(error))
      }
    }
    Storage.remove(key, shared)
    const before = await LiveActivity.getAllActivitiesIds()
    const activity = Titans()
    const now = Date.now()
    const started = await activity.start({ step: 0, session: now, start: now, end: now })
    if (!started) throw new Error("Не удалось запустить Live Activity")
    const after = await LiveActivity.getAllActivitiesIds()
    const id = after.find(item => !before.includes(item))
    if (!id) throw new Error("Не найден ID тренировки")
    if (!Storage.set(key, { id, step: 0, session: now }, shared)) throw new Error("Не удалось сохранить тренировку")
    Storage.set(logKey, "Карточка создана. Обработчик кнопки ещё не срабатывал.", shared)
    console.log("ТИТАНЫ 1.0.4 запущены")
  } catch (error) {
    console.error(String(error))
    await Dialog.alert({ title: "Ошибка запуска", message: String(error) })
  } finally {
    Script.exit()
  }
}
main()
