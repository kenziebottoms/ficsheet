import { useEffect, useState } from "react";
import _ from "lodash";

import type { DropdownOption } from "./types";

type Props<T extends string | number> = {
  name: string;
  label: string;
  inlineLabel?: boolean;
  className?: string;
  compact?: boolean;
  placeholder?: string;
  hidePlaceholder?: boolean;
  options: (T | DropdownOption<T>)[];
  defaultValue?: T | null;
  onChange?: (newValue: T) => void;
}
const Dropdown = <T extends string | number>({
  name,
  label,
  inlineLabel = false,
  className = '',
  compact = false,
  placeholder,
  hidePlaceholder = false,
  options: _options,
  defaultValue,
  onChange,
}: Props<T>) => {
  const [value, setValue] = useState<T | null>(defaultValue ?? null);

  useEffect(() => {
    if (defaultValue != null) {
      setValue(defaultValue)
    }
  }, [defaultValue])

  const options: DropdownOption<T>[] = _options.map(option => {
    return {
      value: (_.get(option, 'value') ?? option) as T,
      label: _.get(option, 'label') as string ?? `${option}`,
    }
  })

  return <div className={`flex flex-col ${className}`}>
    <label className={inlineLabel ? "flex flex-row items-center gap-1" : ""}>
      <div className="whitespace-nowrap">{label}</div>
      <select
        name={name}
        value={value ?? ''}
        onChange={e => {
          if (onChange) {
            onChange(e.target.value as T)
          }
          setValue(e.target.value as T)
        }}
        className={`w-full rounded-md ${compact ? 'h-auto p-1.5' : 'p-2'} border-2 border-primary/50 focus-within:border-primary outline-0`}
      >
        {!hidePlaceholder && <option value="">{placeholder}</option>}
        {options.map((o, i) => <option key={i} value={o.value}>
          {o.label}
        </option>)}
      </select>
    </label>
  </div>
}

export default Dropdown 