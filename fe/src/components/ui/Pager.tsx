import { Icon } from './Icon';

interface PagerProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

const VISIBLE = 5;

export function Pager({ page, totalPages, onChange }: PagerProps) {
  if (totalPages <= 1) return null;
  const start = Math.max(1, Math.min(page - Math.floor(VISIBLE / 2), totalPages - VISIBLE + 1));
  const pages = Array.from({ length: Math.min(VISIBLE, totalPages) }, (_, i) => start + i);

  return (
    <nav className="pager" aria-label="쪽 이동">
      <button type="button" aria-label="이전 쪽" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <Icon name="left" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          aria-label={`${p}쪽`}
          aria-current={p === page ? 'page' : undefined}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      <button type="button" aria-label="다음 쪽" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        <Icon name="right" />
      </button>
    </nav>
  );
}
