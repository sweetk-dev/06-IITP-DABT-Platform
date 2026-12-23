import type { SelfCheckMoreMenuType } from '@iitp-dabt-platform/common';

export const ROUTE_PATHS = {
  HOME: '/',
  DATA_LIST: '/data-list',
  DATA_SEARCH: '/data-search',
  DATA_DETAIL: '/data/:id',
  INFO: '/info',
  SELF_CHECK_START: '/self-check/start',
  SELF_CHECK_IDENTITY: '/self-check/identity',
  SELF_CHECK_QUESTIONS: '/self-check/questions',
  SELF_CHECK_RESULT: '/self-check/result',
  SELF_CHECK_MORE: '/self-check/more'
} as const;

interface DataListOptions {
  q?: string;
  themes?: string;
  types?: string;
}

function withQuery(path: string, values: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export const getDataListPath = (options: DataListOptions = {}) => withQuery(ROUTE_PATHS.DATA_LIST, { ...options });

export const getDataDetailPath = (id: number | string) => ROUTE_PATHS.DATA_DETAIL.replace(':id', String(id));

export const getSupportPath = (menu?: SelfCheckMoreMenuType, themes?: string) =>
  withQuery(ROUTE_PATHS.SELF_CHECK_MORE, { menu, themes });

/** 다른 서비스 주소. 설정하지 않으면 그 서비스로 가는 항목을 화면에서 뺀다. */
export const EXTERNAL_LINKS = {
  policyAssistant: import.meta.env.VITE_POLICY_ASSISTANT_URL,
  routeGuide: import.meta.env.VITE_ROUTE_GUIDE_URL,
  employment: import.meta.env.VITE_EMPLOYMENT_SITE_URL,
  openApiCenter: import.meta.env.VITE_OPEN_API_CENTER_URL
};
