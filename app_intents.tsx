import { AppIntentManager, AppIntentProtocol, LiveActivity } from "scripting"
import { registerTitans } from "./activity_builder"

type Session = { id: string; step: number; session: number }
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
  perform: async (params: { step: number; session: number }) => {
    record("1. Кнопка нажата")
    try {
      const saved = Storage.get<Session>(key, shared)
      if (!saved) throw new Error("Сессия не найдена в общем хранилище")
      if (!params || saved.session !== params.session || saved.step !== params.step || saved.step >= 6) {
        throw new Error("Устаревшее действие или повторное нажатие")
      }
      record("2. Сессия найдена")
      let activity
      try {
        activity = await LiveActivity.from(saved.id, "TitansV3")
      } catch (error) {
        if (!String(error).includes("not registered")) throw error
        record("2a. Регистрация интерфейса в обработчике")
        registerTitans(CompleteSet)
        activity = await LiveActivity.from(saved.id, "TitansV3")
      }
      if (!activity) throw new Error("Не удалось получить активную карточку")
      record("3. Карточка найдена")
      const now = Date.now()
      const step = saved.step + 1
      const state = { step, session: saved.session, start: now, end: now + 60000 }
      const ok = step === 6
        ? await activity.end(state, { dismissTimeInterval: 30 })
        : await activity.update(state)
      if (ok === false) throw new Error("Обновление карточки отклонено")
      if (!Storage.set(key, { ...saved, step }, shared)) throw new Error("Не удалось сохранить прогресс")
      record("4. Подход засчитан: " + step + "/6")
    } catch (error) {
      record("Ошибка кнопки: " + String(error))
      console.error(String(error))
    }
  }
})
