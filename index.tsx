import { Script, LiveActivity } from "scripting"
import { Titans } from "./live_activity"

async function main() {
  try {
    const previous = Storage.get<{ id: string }>("titans_session")
    if (previous?.id) {
      const old = await LiveActivity.from(previous.id, "TitansV3")
      if (old) {
        const now = Date.now()
        await old.end({ step: 6, session: now, start: now, end: now }, { dismissTimeInterval: 0 })
      }
    }
    Storage.remove("titans_session")
    const before = await LiveActivity.getAllActivitiesIds()
    const activity = Titans()
    const now = Date.now()
    const started = await activity.start({ step: 0, session: now, start: now, end: now })
    if (!started) throw new Error("Не удалось запустить Live Activity")
    const after = await LiveActivity.getAllActivitiesIds()
    const id = after.find(item => !before.includes(item))
    if (!id) throw new Error("Не найден ID тренировки")
    Storage.set("titans_session", { id, step: 0, session: now })
    console.log("ТИТАНЫ 1.0.1 запущены")
  } catch (error) {
    console.error(String(error))
  } finally {
    Script.exit()
  }
}
main()
