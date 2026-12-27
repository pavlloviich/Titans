import {
  VStack, HStack, Text, Image, Spacer, Button,
  ProgressView, TimerIntervalLabel, LiveActivity,
  LiveActivityUI, LiveActivityUIExpandedCenter
} from "scripting"
import { TOTAL, plan, type State, type Params, type Action } from "./workout_model"

export function registerTitans(CompleteSet: (params: Params) => any) {
  function Content(s: State & { expanded?: boolean }) {
    const finished = s.step >= TOTAL
    const exercise = plan(s.step)
    const set = s.step % 3 + 1
    const results = s.results || []
    const done = results.filter(r => r.status !== "skipped").length
    const skipped = results.filter(r => r.status === "skipped").length
    const intent = (action: Action) => CompleteSet({ step: s.step, session: s.session, revision: s.revision, action })

    return (
      <VStack spacing={4} padding={s.expanded ? 4 : 9}>
        <HStack spacing={4}>
          <Image systemName="dumbbell.fill" foregroundStyle="systemGreen" />
          <Text font="caption" bold={true}>ТИТАНЫ</Text>
          <Text font="caption2" foregroundStyle="secondaryLabel">1.0.9</Text>
          <Spacer />
          {s.canUndo && !s.editing ? (
            <Button title="↶" intent={intent("undo")} buttonStyle="bordered" controlSize="mini" />
          ) : null}
          <Text font="caption" foregroundStyle="secondaryLabel">{s.step}/{TOTAL}</Text>
        </HStack>
        {finished ? (
          <VStack spacing={4}>
            <Text font="headline">Тренировка завершена</Text>
            <Text font="subheadline">Выполнено {done} · Пропущено {skipped}</Text>
            <Button title="Завершить" systemImage="checkmark" buttonStyle="borderedProminent" tint="systemGreen" intent={intent("finish")} />
          </VStack>
        ) : s.editing ? (
          <VStack spacing={4}>
            <HStack>
              <Text font="headline" lineLimit={1} minScaleFactor={0.75}>{exercise.name}</Text>
              <Spacer />
              <Text font="caption" foregroundStyle="secondaryLabel">Факт · {set}/3</Text>
            </HStack>
            <HStack spacing={6}>
              <VStack spacing={1}>
                <Text font="caption2" foregroundStyle="secondaryLabel">ВЕС, КГ</Text>
                <HStack spacing={4}>
                  <Button title="−" buttonStyle="bordered" controlSize="regular" intent={intent("weightDown")} />
                  <Text font="headline">{s.weight}</Text>
                  <Button title="+" buttonStyle="bordered" controlSize="regular" intent={intent("weightUp")} />
                </HStack>
              </VStack>
              <Spacer />
              <VStack spacing={1}>
                <Text font="caption2" foregroundStyle="secondaryLabel">ПОВТОРЫ</Text>
                <HStack spacing={4}>
                  <Button title="−" buttonStyle="bordered" controlSize="regular" intent={intent("repsDown")} />
                  <Text font="headline">{s.reps}</Text>
                  <Button title="+" buttonStyle="bordered" controlSize="regular" intent={intent("repsUp")} />
                </HStack>
              </VStack>
            </HStack>
            <HStack spacing={4}>
              <Button title="Отмена" buttonStyle="bordered" controlSize="small" intent={intent("cancel")} />
              <Button title="Пропуск" buttonStyle="bordered" controlSize="small" tint="systemRed" intent={intent("skip")} />
              <Spacer />
              <Button title="Сохранить" buttonStyle="borderedProminent" controlSize="regular" tint="systemGreen" intent={intent("save")} />
            </HStack>
          </VStack>
        ) : (
          <VStack spacing={4}>
            <ProgressView value={s.step} total={TOTAL} progressViewStyle="linear" tint="systemGreen" />
            <VStack alignment="leading" spacing={2}>
              <Text font={s.expanded ? "headline" : "title2"} bold={true} lineLimit={1} minScaleFactor={0.75}>{exercise.name}</Text>
              <HStack>
                <Text font="subheadline">{exercise.weight} кг × {exercise.reps} повт.</Text>
                <Spacer />
                <Text font="subheadline" foregroundStyle="secondaryLabel">Подход {set}/3</Text>
              </HStack>
            </VStack>
            <HStack spacing={5}>
              <VStack alignment="leading" spacing={1}>
                <Text font="caption2" foregroundStyle="secondaryLabel">{s.end > s.start ? "ОТДЫХ" : "СТАТУС"}</Text>
                {s.end > s.start ? (
                  <TimerIntervalLabel from={s.start} to={s.end} countsDown={true} showsHours={false} font="headline" foregroundStyle="systemGreen" />
                ) : <Text font="headline" foregroundStyle="systemGreen">Готов</Text>}
              </VStack>
              <Spacer />
              <Button title="Изменить" buttonStyle="bordered" controlSize="regular" intent={intent("edit")} />
              <Button title="Готово" systemImage="checkmark" buttonStyle="borderedProminent" controlSize="regular" tint="systemGreen" intent={intent("done")} />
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
      compactTrailing={s.step < TOTAL && s.end > s.start
        ? <TimerIntervalLabel from={s.start} to={s.end} countsDown={true} showsHours={false} />
        : <Text>{s.step}/{TOTAL}</Text>}
      minimal={<Image systemName="dumbbell.fill" />}
    >
      <LiveActivityUIExpandedCenter>
        <Content {...s} expanded={true} />
      </LiveActivityUIExpandedCenter>
    </LiveActivityUI>
  ))
}
