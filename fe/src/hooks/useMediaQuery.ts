import { useEffect, useState } from 'react';

/** 화면 폭에 따라 구조가 달라지는 곳에서만 쓴다. 모양만 다르면 CSS 로 처리한다. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [query]);
  return matches;
}
