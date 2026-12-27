import {
  VStack, HStack, Text, Image, Spacer, Button,
  ProgressView, TimerIntervalLabel, LiveActivity,
  LiveActivityUI, LiveActivityUIExpandedCenter
} from "scripting"

type State = { step: number; session: number; start: number; end: number }
const exercises = [
  ["Румынская тяга", "20 кг × 12"],
  ["Жим гантелей", "10 кг × 12"]
]

export function registerTitans(CompleteSet: (params: { step: number; session: number }) => any) {
function Content(s: State) {
  const finished = s.step >= 6
  const exercise = exercises[Math.min(Math.floor(s.step / 3), 1)]
  return (
    <VStack spacing={4} padding={8}>
      <HStack>
        <Image systemName="dumbbell.fill" foregroundStyle="systemGreen" />
        <Text font="caption">ТИТАНЫ · 1.0.6</Text>
        <Spacer />
        <Text font="caption">{s.step}/6</Text>
      </HStack>
      <ProgressView value={s.step} total={6} progressViewStyle="linear" tint="systemGreen" />
      {finished ? (
        <Text font="headline">Тренировка завершена</Text>
      ) : (
        <VStack spacing={3}>
          <HStack>
            <Text font="headline">{exercise[0]}</Text>
            <Spacer />
          </HStack>
          <HStack>
            <Text font="subheadline">{exercise[1]} · {s.step % 3 + 1}/3</Text>
            <Spacer />
          </HStack>
          <HStack>
            {s.step > 0 ? (
              <TimerIntervalLabel from={s.start} to={s.end} countsDown={true} />
            ) : (
              <Text font="caption">Готов</Text>
            )}
            <Spacer />
            <Button title="Готово" systemImage="checkmark" buttonStyle="borderedProminent" tint="systemGreen" intent={CompleteSet({ step: s.step, session: s.session })} />
          </HStack>
        </VStack>
      )}
    </VStack>
  )
}

return LiveActivity.register<State>("TitansV3", s => (
  <LiveActivityUI
    content={<Content {...s} />}
    compactLeading={<Image systemName="dumbbell.fill" foregroundStyle="systemGreen" />}
    compactTrailing={s.step > 0 && s.step < 6
      ? <TimerIntervalLabel from={s.start} to={s.end} countsDown={true} />
      : <Text>{s.step}/6</Text>}
    minimal={<Image systemName="dumbbell.fill" />}
  >
    <LiveActivityUIExpandedCenter>
      <Content {...s} />
    </LiveActivityUIExpandedCenter>
  </LiveActivityUI>
))

}
