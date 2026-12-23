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
  nextText: ReactNode;
  onPrevious: () => void;
  onNext: () => void;
}

/** 진행 상태, 문항, 답, 이전·다음을 한 화면에 묶는다. 답을 골라도 저절로 넘어가지 않는다. */
export function SelfCheckQuestion<V extends string | number>({
  questionId, question, note, stepText, totalText, progress, variant, options, value, onChange, scaleEnds, nextText, onPrevious, onNext
}: SelfCheckQuestionProps<V>) {
  const titleId = useId();
  const errorId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const isFirst = useRef(true);
  const [hasError, setHasError] = useState(false);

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
      />
      {scaleEnds && (
        <div className="scale-ends" aria-hidden="true"><span>{scaleEnds[0]}</span><span>{scaleEnds[1]}</span></div>
      )}
      <div className="check-nav">
        <button type="button" className="btn" onClick={onPrevious}>이전</button>
        <button type="submit" className="btn btn--main">{nextText}</button>
      </div>
    </form>
  );
}
