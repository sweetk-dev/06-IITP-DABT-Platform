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

/** 지원 정보에서 한 묶음만 본다 */
export const getSupportGroupPath = (group: string) => withQuery(ROUTE_PATHS.SELF_CHECK_MORE, { group });

/** 제도 하나를 고른 채로 지원 정보를 연다 */
export const getPolicyPath = (id: number) => withQuery(ROUTE_PATHS.SELF_CHECK_MORE, { policy: String(id) });

/** 다른 서비스 주소. 설정하지 않으면 그 서비스로 가는 항목을 화면에서 뺀다. */
export const EXTERNAL_LINKS = {
  policyAssistant: import.meta.env.VITE_POLICY_ASSISTANT_URL,
  routeGuide: import.meta.env.VITE_ROUTE_GUIDE_URL,
  employment: import.meta.env.VITE_EMPLOYMENT_SITE_URL,
  openApiCenter: import.meta.env.VITE_OPEN_API_CENTER_URL
};

/** 정책 상담과 길 찾기를 베타 테스트 동안 붙이는 안내 */
export const OPEN_SERVICE_NOTICE = {
  ask: '현재 베타 테스트 중입니다. 상담은 동시에 10명까지 이용할 수 있고, 주고받은 내용은 서비스 개선을 위해 저장될 수 있습니다.',
  voice: '현재 베타 테스트 중입니다. 동시에 10명까지 이용할 수 있습니다.',
  route: '현재 베타 테스트 중입니다. 동시에 10명까지 이용할 수 있습니다.'
};

/**
 * 정책 상담으로 질문을 넘기는 주소.
 * 질문에 건강이나 형편이 적힐 수 있어 서버 기록에 남지 않는 # 뒤에 붙인다.
 */
export const getAskUrl = (question?: string) => {
  const base = EXTERNAL_LINKS.policyAssistant;
  const text = question?.trim();
  return base && text ? `${base}#ask=${encodeURIComponent(text)}` : base;
};

/** 정책 상담을 열어 바로 말로 묻는 주소 */
export const getVoiceUrl = () => EXTERNAL_LINKS.policyAssistant && `${EXTERNAL_LINKS.policyAssistant}#voice`;
