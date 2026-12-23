import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDataListPath } from '../../routes';
import { Icon } from './Icon';

interface HeaderSearchProps {
  id: string;
  autoFocus?: boolean;
}

export function HeaderSearch({ id, autoFocus }: HeaderSearchProps) {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigate(getDataListPath({ q: term.trim() }));
    setTerm('');
  };

  return (
    <form className="mini-search" role="search" aria-label="데이터 검색" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor={id}>데이터 검색어</label>
      <input
        id={id}
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="데이터 검색"
        autoComplete="off"
        enterKeyHint="search"
        autoFocus={autoFocus}
      />
      <button type="submit" className="icon-btn" aria-label="검색"><Icon name="search" /></button>
    </form>
  );
}
