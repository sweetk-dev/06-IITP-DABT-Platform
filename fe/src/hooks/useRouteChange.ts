import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// 처음 연 화면에서는 초점을 옮기지 않는다
let hasNavigated = false;

/** 화면이 바뀌면 맨 위에서 시작한다. 뒤로 가기는 브라우저가 기억한 위치를 따른다. */
export function useRouteChange() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    hasNavigated = true;
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);
}

/** 옮겨 온 화면의 본문으로 초점을 보내, 화면낭독기와 키보드가 이전 화면에 남지 않게 한다 */
export function useFocusMain() {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (hasNavigated) document.getElementById('main-content')?.focus({ preventScroll: true });
    });
    return () => window.clearTimeout(timer);
  }, []);
}
