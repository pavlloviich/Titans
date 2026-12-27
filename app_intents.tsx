import { AppIntentManager, AppIntentProtocol, LiveActivity } from "scripting"

type Session = { id: string; step: number; session: number }

export const CompleteSet = AppIntentManager.register({
  name: "CompleteSet",
  protocol: AppIntentProtocol.LiveActivityIntent,
  perform: async (params: { step: number; session: number }) => {
    try {
      console.log("Titans: CompleteSet", JSON.stringify(params))
      const saved = Storage.get<Session>("titans_session")
      if (!saved) throw new Error("Titans: session missing")
      if (saved.session !== params.session || saved.step !== params.step || saved.step >= 6) {
        throw new Error("Titans: stale or duplicate action")
      }
      const activity = await LiveActivity.from(saved.id, "TitansV3")
      if (!activity) throw new Error("Titans: active Live Activity not found")
      const now = Date.now()
      const step = saved.step + 1
      const state = { step, session: saved.session, start: now, end: now + 60000 }
      const ok = step === 6
        ? await activity.end(state, { dismissTimeInterval: 30 })
        : await activity.update(state)
      if (ok === false) throw new Error("Titans: activity update rejected")
      if (!Storage.set("titans_session", { ...saved, step })) throw new Error("Titans: could not persist progress")
      console.log("Titans: completed step", step)
    } catch (error) {
      Storage.set("titans_last_error", String(error))
      console.error(String(error))
    }
  }
})
