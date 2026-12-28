import { useEffect } from 'react';

export const SITE_NAME = '장애인 자립 지원 허브';

/** 화면마다 브라우저 탭 제목을 바꾼다. 비우면 사이트 이름만 쓴다. */
export function useDocumentTitle(pageTitle?: string) {
  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} | ${SITE_NAME}` : SITE_NAME;
  }, [pageTitle]);
}
