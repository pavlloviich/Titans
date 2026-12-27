import { AppIntentManager, AppIntentProtocol, LiveActivity } from "scripting"

type Session = { id: string; step: number; session: number }

export const CompleteSet = AppIntentManager.register({
  name: "CompleteSet",
  protocol: AppIntentProtocol.LiveActivityIntent,
  perform: async (params: { step: number; session: number }) => {
    const saved = Storage.get<Session>("titans_session")
    if (!saved || saved.session !== params.session || saved.step !== params.step || saved.step >= 6) return
    const activity = await LiveActivity.from(saved.id, "TitansV3")
    if (!activity) return
    const now = Date.now()
    const step = saved.step + 1
    const state = { step, session: saved.session, start: now, end: now + 60000 }
    if (step === 6) {
      await activity.end(state, { dismissTimeInterval: 30 })
    } else {
      await activity.update(state)
    }
    Storage.set("titans_session", { ...saved, step })
  }
})
