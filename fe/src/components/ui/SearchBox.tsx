import { FormEvent, useEffect, useState } from 'react';
import { Icon } from './Icon';

interface SearchBoxProps {
  id: string;
  label: string;
  hideLabel?: boolean;
  defaultValue?: string;
  className?: string;
  onSearch: (term: string) => void;
}

export function SearchBox({ id, label, hideLabel, defaultValue = '', className, onSearch }: SearchBoxProps) {
  const [term, setTerm] = useState(defaultValue);
  useEffect(() => setTerm(defaultValue), [defaultValue]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(term.trim());
  };

  return (
    <form className={className} role="search" aria-label={label} onSubmit={handleSubmit}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>{label}</label>
      <div className="search-box">
        <input
          id={id}
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="휠체어, 일자리, 병원"
          autoComplete="off"
          enterKeyHint="search"
        />
        <button type="submit" aria-label="검색"><Icon name="search" size={26} /></button>
      </div>
    </form>
  );
}
