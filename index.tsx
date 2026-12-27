import { Script, LiveActivity } from "scripting"
import { Titans } from "./live_activity"

async function main() {
  try {
    const lastError = Storage.get<string>("titans_last_error")
    if (lastError) console.error("Previous button error:", lastError)
    Storage.remove("titans_last_error")
    const previous = Storage.get<{ id: string }>("titans_session")
    if (previous?.id) {
      try {
        const old = await LiveActivity.from(previous.id, "TitansV3")
        if (old) await old.end(undefined, { dismissTimeInterval: 0 })
      } catch (error) {
        console.warn("Previous activity cleanup:", String(error))
      }
    }
    Storage.remove("titans_session")
    const before = await LiveActivity.getAllActivitiesIds()
    const activity = Titans()
    const now = Date.now()
    const started = await activity.start({ step: 0, session: now, start: now, end: now })
    if (!started) throw new Error("Не удалось запустить Live Activity")
    const after = await LiveActivity.getAllActivitiesIds()
    const id = activity.activityId || after.find(item => !before.includes(item))
    if (!id) throw new Error("Не найден ID тренировки")
    if (!Storage.set("titans_session", { id, step: 0, session: now })) throw new Error("Не удалось сохранить тренировку")
    console.log("ТИТАНЫ 1.0.3 запущены")
  } catch (error) {
    console.error(String(error))
  } finally {
    Script.exit()
  }
}
main()
