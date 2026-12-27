import {
  VStack, HStack, Text, Image, Spacer, Button,
  ProgressView, TimerIntervalLabel, LiveActivity,
  LiveActivityUI, LiveActivityUIExpandedCenter
} from "scripting"

type State = { step: number; session: number; start: number; end: number }
const exercises = [
  ["Румынская тяга", "20 кг", "12"],
  ["Жим гантелей", "10 кг", "12"]
]

export function registerTitans(CompleteSet: (params: { step: number; session: number }) => any) {
  function Content(s: State & { expanded?: boolean }) {
    const finished = s.step >= 6
    const exercise = exercises[Math.min(Math.floor(s.step / 3), 1)]
    const set = s.step % 3 + 1

    return (
      <VStack spacing={s.expanded ? 3 : 6} padding={s.expanded ? 4 : 12}>
        <HStack spacing={5}>
          <Image systemName="dumbbell.fill" foregroundStyle="systemGreen" />
          <Text font="caption" bold={true}>ТИТАНЫ</Text>
          <Text font="caption2" foregroundStyle="secondary">1.0.7</Text>
          <Spacer />
          <Text font="caption" foregroundStyle="secondary">{s.step} из 6</Text>
        </HStack>
        <ProgressView value={s.step} total={6} progressViewStyle="linear" tint="systemGreen" />
        {finished ? (
          <VStack spacing={4}>
            <Image systemName="checkmark.circle.fill" foregroundStyle="systemGreen" />
            <Text font="headline">Тренировка завершена</Text>
            <Text font="caption">Все 6 подходов выполнены</Text>
          </VStack>
        ) : (
          <VStack spacing={s.expanded ? 3 : 6}>
            <VStack alignment="leading" spacing={2}>
              <Text font={s.expanded ? "headline" : "title2"} bold={true} lineLimit={1} minimumScaleFactor={0.75}>
                {exercise[0]}
              </Text>
              <HStack spacing={6}>
                <Text font="subheadline">{exercise[1]} × {exercise[2]} повт.</Text>
                <Spacer />
                <Text font="subheadline" foregroundStyle="secondary">Подход {set}/3</Text>
              </HStack>
            </VStack>
            <HStack spacing={10}>
              <VStack alignment="leading" spacing={1}>
                <Text font="caption" foregroundStyle="secondary">{s.step > 0 ? "ОТДЫХ" : "СТАТУС"}</Text>
                {s.step > 0 ? (
                  <TimerIntervalLabel from={s.start} to={s.end} countsDown={true} font={s.expanded ? "headline" : "title2"} foregroundStyle="systemGreen" />
                ) : (
                  <Text font="headline" foregroundStyle="systemGreen">Готов</Text>
                )}
              </VStack>
              <Spacer />
              <Button
                title="Готово"
                systemImage="checkmark"
                buttonStyle="borderedProminent"
                controlSize={s.expanded ? "regular" : "large"}
                tint="systemGreen"
                intent={CompleteSet({ step: s.step, session: s.session })}
              />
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
        <Content {...s} expanded={true} />
      </LiveActivityUIExpandedCenter>
    </LiveActivityUI>
  ))
}
