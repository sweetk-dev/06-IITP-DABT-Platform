import { KeyboardEvent, useRef } from 'react';
import { Icon } from '../ui/Icon';

export interface RadioOption<V extends string | number> {
  value: V;
  label: string;
  /** 화면낭독기가 읽을 이름. 비우면 label 을 읽는다. */
  ariaLabel?: string;
}

interface SelfCheckRadioGroupProps<V extends string | number> {
  options: ReadonlyArray<RadioOption<V>>;
  value: V | null | undefined;
  onChange: (value: V) => void;
  labelledBy: string;
  describedBy?: string;
  /** 화살표 키가 아니라 직접 눌러 골랐을 때 */
  onPick?: () => void;
  /** scale 의 양 끝 이름 */
  ends?: [min: string, max: string];
  /** scale 은 숫자 척도, choice 는 글 목록 */
  variant: 'scale' | 'choice';
}

/** 하나만 고르는 답. Tab 으로 한 번 들어가고 화살표로 옮기며 고른다. */
export function SelfCheckRadioGroup<V extends string | number>({ options, value, onChange, labelledBy, describedBy, onPick, ends, variant }: SelfCheckRadioGroupProps<V>) {
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const tabbableIndex = Math.max(selectedIndex, 0);

  const selectAt = (index: number) => {
    const next = (index + options.length) % options.length;
    onChange(options[next].value);
    itemRefs.current[next]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent, index: number) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: options.length - 1
    };
    if (e.key in moves) {
      e.preventDefault();
      selectAt(moves[e.key]);
    }
  };

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} aria-describedby={describedBy} className={variant === 'scale' ? 'scale' : 'choices'}>
      {options.map((option, index) => (
        <button
          key={String(option.value)}
          ref={(el) => { itemRefs.current[index] = el; }}
          type="button"
          role="radio"
          aria-checked={index === selectedIndex}
          aria-label={option.ariaLabel}
          tabIndex={index === tabbableIndex ? 0 : -1}
          className="answer"
          onClick={() => {
            onChange(option.value);
            onPick?.();
          }}
          onKeyDown={(e) => handleKeyDown(e, index)}
        >
          <span>{option.label}</span>
          {ends && index === 0 && <span>{ends[0]}</span>}
          {ends && index === options.length - 1 && <span>{ends[1]}</span>}
          {index === selectedIndex && <Icon name="check" size={28} />}
        </button>
      ))}
    </div>
  );
}
