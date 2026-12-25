import { FormEvent, ReactNode, useEffect, useId, useRef, useState } from 'react';
import { SelfCheckRadioGroup, type RadioOption } from './SelfCheckRadioGroup';

interface SelfCheckQuestionProps<V extends string | number> {
  /** 문항이 바뀌었는지 가리는 값 */
  questionId: string;
  question: string;
  note?: string;
  stepText: string;
  totalText: string;
  /** 0~1 */
  progress: number;
  variant: 'scale' | 'choice';
  options: ReadonlyArray<RadioOption<V>>;
  value: V | null | undefined;
  onChange: (value: V) => void;
  scaleEnds?: [min: string, max: string];
  /** 답을 누르면 다음으로 넘어갈지 여부 */
  autoAdvance: boolean;
  nextText: ReactNode;
  onPrevious: () => void;
  onNext: () => void;
}

/** 누른 답을 눈으로 확인할 시간(ms) */
const ADVANCE_DELAY = 350;

/**
 * 진행 상태, 문항, 답, 이전·다음을 한 화면에 묶는다.
 * 답을 누르면 다음 문항으로 넘어간다. 화살표 키로 고를 때와 마지막 문항에서는 넘어가지 않는다.
 */
export function SelfCheckQuestion<V extends string | number>({
  questionId, question, note, stepText, totalText, progress, variant, options, value, onChange, scaleEnds, autoAdvance, nextText, onPrevious, onNext
}: SelfCheckQuestionProps<V>) {
  const titleId = useId();
  const errorId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const isFirst = useRef(true);
  const [hasError, setHasError] = useState(false);

  const timerRef = useRef<number>();
  const onNextRef = useRef(onNext);
  onNextRef.current = onNext;

  // 문항이 바뀌거나 화면을 떠나면 예약한 이동을 지운다
  useEffect(() => () => window.clearTimeout(timerRef.current), [questionId]);

  const handlePick = () => {
    if (!autoAdvance) return;
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => onNextRef.current(), ADVANCE_DELAY);
  };

  // 문항이 바뀌면 화면낭독기가 새 문항부터 읽도록 초점을 옮긴다
  useEffect(() => {
    setHasError(false);
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, [questionId]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    window.clearTimeout(timerRef.current);
    if (value === null || value === undefined) {
      setHasError(true);
      formRef.current?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')?.focus();
      return;
    }
    onNext();
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <p className="check-step"><span>{stepText}</span><span>{totalText}</span></p>
      <div className="check-bar" aria-hidden="true"><span style={{ width: `${progress * 100}%` }} /></div>
      <h1 id={titleId} ref={titleRef} tabIndex={-1}>{question}</h1>
      {note && <p className="note">{note}</p>}
      <p id={errorId} className="check-error" role="alert">{hasError && '답을 하나 골라 주세요.'}</p>
      <SelfCheckRadioGroup
        variant={variant}
        options={options}
        value={value}
        labelledBy={titleId}
        describedBy={errorId}
        onChange={(next) => {
          setHasError(false);
          onChange(next);
        }}
        onPick={handlePick}
        ends={scaleEnds}
      />
      {autoAdvance && <p className="note check-tip">누르면 다음 문항으로 넘어갑니다.</p>}
      <div className="check-nav">
        <button type="button" className="btn" onClick={onPrevious}>이전</button>
        <button type="submit" className={value === null || value === undefined ? 'btn btn--wait' : 'btn btn--main'}>{nextText}</button>
      </div>
    </form>
  );
}
