// 응답 포맷팅 유틸리티 - 완벽한 모듈화 (common 패키지 완전 활용)
import { Response } from 'express';
import { 
  expandSearchTerms,
  ApiResponse, 
  PaginationRes, 
  PAGINATION_CONSTANTS 
} from '@iitp-dabt-platform/common';

// 성공 응답 생성 함수
export function createSuccessResponse<T>(
  res: Response,
  data: T,
  statusCode: number = 200,
  meta?: any
): void {
  const response: ApiResponse<T> = {
    success: true,
    data,
    ...(meta && { meta }),
  };

  res.status(statusCode).json(response);
}

// 페이지네이션 메타데이터 생성 함수
export function createPaginationMeta(
  page: number,
  pageSize: number,
  totalItems: number
): PaginationRes<any> {
  const totalPages = Math.ceil(totalItems / pageSize);
  
  return {
    items: [],
    total: totalItems,
    page,
    limit: pageSize,
    totalPages,
  };
}

// 페이지네이션된 응답 생성 함수
export function createPaginatedResponse<T>(
  res: Response,
  data: T[],
  page: number,
  pageSize: number,
  totalItems: number,
  statusCode: number = 200,
  additionalMeta?: any
): void {
  const totalPages = Math.ceil(totalItems / pageSize);
  
  const response: PaginationRes<T> = {
    items: data,
    total: totalItems,
    page,
    limit: pageSize,
    totalPages,
  };

  res.status(statusCode).json(response);
}

// 에러 응답 생성 함수
export function createErrorResponse(
  res: Response,
  message: string,
  statusCode: number = 500,
  code: string = 'INTERNAL_ERROR',
  details?: any
): void {
  const response = {
    success: false,
    error: {
      code,
      message,
      ...(details && { details }),
    },
  };

  res.status(statusCode).json(response);
}

// 기본 페이지네이션 파라미터 적용 함수
export function applyDefaultPagination(
  page?: number,
  pageSize?: number
): { page: number; pageSize: number } {
  return {
    page: page ?? PAGINATION_CONSTANTS.DEFAULT_PAGE,
    pageSize: pageSize ?? PAGINATION_CONSTANTS.DEFAULT_PAGE_SIZE,
  };
}

// 페이지네이션 오프셋 계산 함수
export function calculateOffset(page: number, pageSize: number): number {
  return page * pageSize;
}

// 페이지네이션 제한 계산 함수
export function calculateLimit(pageSize: number): number {
  return Math.min(pageSize, PAGINATION_CONSTANTS.MAX_PAGE_SIZE);
}

// 정렬 옵션 처리 함수
// [2026-10] 'recent'(최신순, 기본값)의 기준 컬럼 변경: sys_data_reg_dt → src_latest_chn_dt
//  - sys_data_reg_dt 는 플랫폼에 "처음 등록한 날"이라 이후 갱신 배치(08)가 건드리지 않는다.
//    그래서 홈 "최신 데이터"·목록 순서가 데이터가 새로 갱신돼도 바뀌지 않았다.
//  - src_latest_chn_dt 는 원천 데이터의 최종 변경일(기초 통계는 08 배치가 갱신)로,
//    상세 화면 "최종 수정일"과 같은 값이다. 화면에 보이는 날짜와 정렬 기준이 일치하게 된다.
//  - 값이 같은 행이 많아 순서가 매번 달라지지 않도록, 실제 ORDER BY 는 buildDataOrder() 로 data_id 를 보조 키로 붙인다.
export function processSortOption(sort?: string): { orderBy: string; direction: 'ASC' | 'DESC' } {
  switch (sort) {
    case 'alpha':
      return { orderBy: 'title', direction: 'ASC' };
    case 'recent':
    default:
      return { orderBy: 'src_latest_chn_dt', direction: 'DESC' };
  }
}

/**
 * sys_data_summary_info 조회용 ORDER BY 절 생성 (2026-10 추가)
 *
 * - 날짜 컬럼(src_latest_chn_dt 등) 정렬은 NULL 을 항상 뒤로 보낸다.
 *   PostgreSQL 은 DESC 정렬 시 NULL 을 "맨 앞"에 두므로, 날짜가 비어 있는 데이터가
 *   "최신 데이터" 1순위로 올라오는 것을 막기 위함. (Sequelize 는 'DESC NULLS LAST' 방향 문자열을 지원)
 * - 같은 값끼리의 순서를 고정하기 위해 data_id 를 보조 정렬 키로 추가한다
 *   (페이지를 넘길 때 같은 행이 중복/누락되는 현상 방지). 보조 키 방향은 주 정렬과 같게.
 *
 * @returns BaseRepository 의 order 옵션 형식 ([컬럼, 방향][])
 */
export function buildDataOrder(orderBy: string, direction: 'ASC' | 'DESC'): [string, string][] {
  const isDateColumn = /_dt$/.test(orderBy);
  const primary: [string, string] = [orderBy, isDateColumn ? `${direction} NULLS LAST` : direction];
  return orderBy === 'data_id' ? [primary] : [primary, ['data_id', direction]];
}

// 검색어를 낱말별 "찾을 말" 목록으로 바꾸고 SQL LIKE 특수문자를 이스케이프한다
export function processSearchTerms(q?: string): string[][] {
  return expandSearchTerms(q).map(terms => terms.map(term => term.replace(/[\\%_]/g, '\\$&')));
}

// 필터 조건 처리 함수
export function processFilterConditions(filters: {
  themes?: string;
  types?: string;
  gender?: string;
  disLevel?: string;
  ageCond?: string;
}): Record<string, any> {
  const conditions: Record<string, any> = {};

  // 테마 필터 처리
  if (filters.themes) {
    const themeList = filters.themes.split(',').map(t => t.trim());
    conditions.self_rlty_type = themeList;
  }

  // 데이터 타입 필터 처리
  if (filters.types) {
    const typeList = filters.types.split(',').map(t => t.trim());
    conditions.data_type = typeList;
  }

  // 성별 필터 처리
  if (filters.gender) {
    conditions.gender = filters.gender;
  }

  // 장애 정도 필터 처리
  if (filters.disLevel) {
    conditions.dis_level = filters.disLevel;
  }

  // 연령 조건 필터 처리
  if (filters.ageCond) {
    conditions.age_cond = filters.ageCond;
  }

  return conditions;
}

// 응답 헤더 설정 함수
export function setResponseHeaders(
  res: Response,
  headers: Record<string, string>
): void {
  Object.entries(headers).forEach(([key, value]) => {
    res.setHeader(key, value);
  });
}

// 캐시 헤더 설정 함수
export function setCacheHeaders(
  res: Response,
  maxAge: number = 300, // 5분
  etag?: string
): void {
  res.setHeader('Cache-Control', `public, max-age=${maxAge}`);
  if (etag) {
    res.setHeader('ETag', etag);
  }
}
