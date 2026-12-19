import { useId, type ReactElement } from 'react';

export interface SliderProps {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly valueDisplay: string;
  readonly onChange: (value: number) => void;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  valueDisplay,
  onChange,
}: SliderProps): ReactElement {
  const inputId = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-xs font-medium text-[#35312B]">
          {label}
        </label>
        <span className="tabular-nums font-mono text-xs font-semibold text-[#171614]">
          {valueDisplay}
        </span>
      </div>
      <input
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => {
          onChange(Number(event.target.value));
        }}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#DDD6C7] accent-[#171614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171614]"
      />
    </div>
  );
}
