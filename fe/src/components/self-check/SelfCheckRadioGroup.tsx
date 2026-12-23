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
  /** scale 은 가로 다섯 칸, choice 는 세로 목록 */
  variant: 'scale' | 'choice';
}

/** 하나만 고르는 답. Tab 으로 한 번 들어가고 화살표로 옮기며 고른다. */
export function SelfCheckRadioGroup<V extends string | number>({ options, value, onChange, labelledBy, describedBy, variant }: SelfCheckRadioGroupProps<V>) {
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
          onClick={() => onChange(option.value)}
          onKeyDown={(e) => handleKeyDown(e, index)}
        >
          {option.label}
          {index === selectedIndex && <Icon name="check" size={20} />}
        </button>
      ))}
    </div>
  );
}
